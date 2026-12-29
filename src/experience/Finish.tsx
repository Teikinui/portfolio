import { forwardRef, useMemo } from 'react';
import { BlendFunction, Effect, EffectAttribute } from 'postprocessing';
import { Uniform } from 'three';

/** Étalonnage final : vignettage, grain fin et léger contraste. */
class FinishEffect extends Effect {
  constructor() {
    super('Finish', /* glsl */ `
      uniform float uVignette, uGrain, uSeed;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + uSeed) * 43758.5453); }
      void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
        vec3 c = inputColor.rgb;
        vec2 d = (uv - .5) * vec2(1.05, 1.);
        c *= 1. - uVignette * smoothstep(.16, .78, dot(d, d) * 1.9);
        c = mix(c, c * c * (3. - 2. * c), .16);
        float l = dot(c, vec3(.3, .6, .1));
        c = max(c + (h(uv * resolution) - .5) * uGrain * (.07 + l), 0.);
        outputColor = vec4(c, inputColor.a);
      }`, {
      blendFunction: BlendFunction.NORMAL,
      uniforms: new Map<string, Uniform>([['uVignette', new Uniform(0.4)], ['uGrain', new Uniform(0.022)], ['uSeed', new Uniform(0)]]),
    });
  }
}
export const Finish = forwardRef<Effect>(function Finish(_, ref) {
  const effect = useMemo(() => new FinishEffect(), []);
  return <primitive ref={ref} object={effect} dispose={null} />;
});

/**
 * Profondeur de champ légère : seize prises en spirale, rayon proportionnel à l'écart au plan net.
 * Une passe unique, coupée dès que la scène n'en a pas besoin.
 */
class LensEffect extends Effect {
  constructor() {
    super('Lens', /* glsl */ `
      uniform float uFocus, uAmount;
      float coc(float d){ float z = -getViewZ(d), r = z / uFocus; return clamp(r > 1. ? (r - 1.35) * .8 : (.72 - r) * 1.5, 0., 1.); }
      void mainImage(const in vec4 inputColor, const in vec2 uv, const in float depth, out vec4 outputColor) {
        float own = coc(depth), turn = 6.2831 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
        vec2 R = vec2(1. / aspect, 1.) * .0082 * uAmount;
        vec3 sum = min(inputColor.rgb, vec3(6.)); float w = 1.;
        for (int i = 0; i < 16; i++) {
          float f = sqrt((float(i) + .5) / 16.), a = float(i) * 2.399963 + turn; vec2 q = uv + vec2(cos(a), sin(a)) * f * R;
          float c = coc(readDepth(q));
          // Un point flou déborde sur ses voisins ; un point net ne bave jamais
          float k = smoothstep(f - .3, f + .1, max(min(own, c + .15), c * step(own, c)));
          sum += min(textureLod(inputBuffer, q, 0.).rgb, vec3(6.)) * k; w += k;
        }
        outputColor = vec4(sum / w, inputColor.a);
      }`, {
      blendFunction: BlendFunction.NORMAL, attributes: EffectAttribute.CONVOLUTION | EffectAttribute.DEPTH,
      uniforms: new Map<string, Uniform>([['uFocus', new Uniform(40)], ['uAmount', new Uniform(0)]]),
    });
  }
}
export const Lens = forwardRef<Effect>(function Lens(_, ref) {
  const effect = useMemo(() => new LensEffect(), []);
  return <primitive ref={ref} object={effect} dispose={null} />;
});
