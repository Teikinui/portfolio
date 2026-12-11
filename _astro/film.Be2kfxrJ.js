import{M as e,O as t,a as n,j as r,k as i,m as a,s as o,t as s}from"./three.module.BACdnoYR.js";var c=`
  attribute vec3 posC;
  attribute vec3 posD;
  attribute vec4 aB;
  attribute vec2 aD;
  attribute float aRand;

  uniform float uTime;
  uniform float uMorph;
  uniform float uIntro;
  uniform float uSize;
  uniform float uPixel;
  uniform float uAlpha;
  uniform vec2  uOffset;
  uniform float uShift;
  uniform vec2  uPointer;
  uniform float uPush;
  uniform float uAspect;

  varying float vAlpha;

  float ease(float x) { return x < 0.5 ? 4.0 * x * x * x : 1.0 - pow(-2.0 * x + 2.0, 3.0) / 2.0; }
  float stage(float m, float i) { return ease(clamp((m - i) * 1.45 - aRand * 0.45, 0.0, 1.0)); }

  vec3 fieldPos(vec3 p) {
    float w = sin(p.x * 0.55 + uTime * 0.42) * 0.3
            + sin(p.z * 0.85 - uTime * 0.31 + p.x * 0.2) * 0.2
            + sin((p.x + p.z) * 1.7 + uTime * 0.6) * 0.04;
    return vec3(p.x, p.y + w, p.z);
  }

  vec3 gatePos() {
    if (aB.w > 0.5) {
      // la porte : un cadre rectangulaire debout, que le flux traverse
      float t = fract(aB.y / 6.2831853 + uTime * 0.015) * 4.0;
      float hw = 0.85, hh = 1.35;
      vec2 q;
      if (t < 1.0) q = vec2(mix(-hw, hw, t), hh);
      else if (t < 2.0) q = vec2(hw, mix(hh, -hh, t - 1.0));
      else if (t < 3.0) q = vec2(mix(hw, -hw, t - 2.0), -hh);
      else q = vec2(-hw, mix(-hh, hh, t - 3.0));
      float j = (aB.z - 0.6);
      return vec3(j * 0.22, q.y + j * 0.05, q.x + j * 0.05);
    }
    float u = fract(aB.x + uTime * 0.035);
    float x = mix(-7.5, 6.0, u);
    float funnel = mix(3.2, 0.62, smoothstep(-7.5, -0.15, x));
    float r = x < 0.0 ? funnel * aB.z : 0.05 + 0.14 * aB.z;
    return vec3(x, r * cos(aB.y), r * sin(aB.y));
  }

  vec3 stackPos() {
    vec3 p = posD;
    if (aD.x > 0.5) p.y = mix(-1.15, 1.15, fract(aD.y + uTime * 0.1));
    return p;
  }

  void main() {
    float m = uMorph;
    float k0 = stage(m, 0.0);
    float k1 = stage(m, 1.0);
    float k2 = stage(m, 2.0);

    vec3 p = fieldPos(position);
    p = mix(p, gatePos(), k0);
    p = mix(p, posC, k1);
    p = mix(p, stackPos(), k2);

    // turbulence pendant les transitions
    float turb = k0 * (1.0 - k0) + k1 * (1.0 - k1) + k2 * (1.0 - k2);
    float s = aRand * 6.2831;
    p += vec3(sin(s * 3.0 + uTime), cos(s * 2.0 + uTime * 0.8), sin(s * 5.0 - uTime * 0.6)) * turb * 0.9;

    // respiration
    p += vec3(sin(uTime * 0.5 + s), cos(uTime * 0.4 + s * 1.3), sin(uTime * 0.45 + s * 0.7)) * 0.018;

    // entrée : les points arrivent d'une dispersion
    float intro = ease(clamp(uIntro * 1.4 - aRand * 0.4, 0.0, 1.0));
    p = mix(p * 2.6 + vec3(0.0, 0.0, 4.0) * (aRand - 0.5), p, intro);

    p.xy += uOffset;
    p.x += uShift * max(k1, k2);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    // le curseur écarte les points autour de lui (en espace écran, quelle que soit la rotation)
    vec2 pd = gl_Position.xy / gl_Position.w - uPointer;
    pd.x *= uAspect;
    float pr = length(pd);
    float lift = uPush * smoothstep(0.34, 0.0, pr);
    vec2 pdir = pd / max(pr, 0.001);
    pdir.x /= uAspect;
    gl_Position.xy += pdir * lift * lift * 0.2 * gl_Position.w;

    float depth = clamp(1.0 - (-mv.z - 7.0) / 26.0, 0.25, 1.0);
    float near = clamp(1.0 - (-mv.z - 6.0) / 12.0, 0.0, 1.0);
    float fieldNear = (1.0 - k0) * near;
    gl_PointSize = uSize * uPixel * (0.55 + aRand * 0.9) * (10.0 / -mv.z) * (1.0 + (1.0 - k0) * 0.45 + 1.5 * fieldNear) * (1.0 + lift * 0.6);

    float streamBoost = (aB.w < 0.5 && fract(aB.x + uTime * 0.035) > 0.555) ? 1.0 : 0.0;
    float fieldBoost = (1.0 + 1.6 * (1.0 - k0)) * mix(1.0, 0.8 + 0.8 * near, 1.0 - k0);
    vAlpha = uAlpha * fieldBoost * (0.3 + 0.7 * aRand) * depth * intro * (1.0 + streamBoost * k0 * (1.0 - k1) * 0.8);
  }
`,l=`
  uniform vec3 uColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.12, d) * vAlpha;
    if (a < 0.003) discard;
    gl_FragColor = vec4(uColor, a);
  }
`;function u(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}function d(e){let t=u(7),r=new Float32Array(e*3),i=new Float32Array(e*3),o=new Float32Array(e*3),s=new Float32Array(e*4),c=new Float32Array(e*2),l=new Float32Array(e),d=Math.round(Math.sqrt(e*1.15)),f=Math.ceil(e/d),p=1.2,m=.72,h=[-1.15,0,1.15],g=[[-1.1,-.5],[.2,.45],[1.2,-.3],[-.35,.8],[.8,.9]];for(let n=0;n<e;n++){l[n]=t();let e=n%d,a=Math.floor(n/d),u=(e/(d-1)-.5)*16,_=4.8-a/(f-1)*16.4;r.set([u,-1.65-_*.15-Math.max(_,0)**2*.09,_],n*3);let v=+(t()<.14);s.set([t(),t()*Math.PI*2,.2+Math.sqrt(t())*.8,v],n*4);let y=Math.floor(t()*4*3),b=y%4-1.5,x=Math.floor(y/4)-1,S=Math.floor(t()*3),C=(t()-.5)*m,w=(t()-.5)*m,T=(t()<.5?-.5:.5)*m,E,D,O;if(t()<.55){let e=[(t()<.5?-.5:.5)*m,(t()<.5?-.5:.5)*m,C],n=Math.floor(t()*3);[E,D,O]=n===0?[e[2],e[0],e[1]]:n===1?[e[0],e[2],e[1]]:[e[0],e[1],e[2]]}else[E,D,O]=S===0?[T,C,w]:S===1?[C,T,w]:[C,w,T];if(i.set([b*p+E,x*p+D,O],n*3),t()<.2){let e=g[Math.floor(t()*g.length)];c.set([1,t()],n*2),o.set([e[0]+(t()-.5)*.06,0,e[1]+(t()-.5)*.06],n*3)}else{let e=h[Math.floor(t()*h.length)],r=(t()-.5)*3.8,i=(t()-.5)*2.5;t()<.35&&(t()<.5?r=t()<.5?-1.9:1.9:i=t()<.5?-1.25:1.25),c.set([0,0],n*2),o.set([r,e+(t()-.5)*.03,i],n*3)}}let _=new n;return _.setAttribute(`position`,new a(r,3)),_.setAttribute(`posC`,new a(i,3)),_.setAttribute(`posD`,new a(o,3)),_.setAttribute(`aB`,new a(s,4)),_.setAttribute(`aD`,new a(c,2)),_.setAttribute(`aRand`,new a(l,1)),_}function f(n,{reducedMotion:a=!1}={}){let u;try{u=new s({canvas:n,antialias:!1,alpha:!0,powerPreference:`high-performance`})}catch{return null}if(!u.getContext())return null;let f=Math.min(window.innerWidth,window.innerHeight)<700||(navigator.hardwareConcurrency||8)<=4?7e3:16e3,p=Math.min(window.devicePixelRatio||1,2);u.setPixelRatio(p);let m=new r,h=new t(34,1,.1,60);h.position.set(0,.6,10.5);let g=new e({vertexShader:c,fragmentShader:l,transparent:!0,depthWrite:!1,blending:2,uniforms:{uTime:{value:0},uMorph:{value:0},uIntro:{value:+!!a},uSize:{value:2.5},uPixel:{value:p},uAlpha:{value:.75},uOffset:{value:[0,0]},uShift:{value:0},uPointer:{value:[0,0]},uPush:{value:0},uAspect:{value:1},uColor:{value:new o(`#ecebe6`)}}}),_=new i(d(f),g);_.frustumCulled=!1,m.add(_);let v={target:0,morph:0,pointer:[0,0],ptr:[0,0],cursor:[0,0],push:0,pushTarget:0,running:!0,visible:!0,t0:performance.now(),last:0};function y(){let e=n.clientWidth,t=n.clientHeight;u.setSize(e,t,!1),h.aspect=e/t,h.updateProjectionMatrix(),g.uniforms.uAspect.value=e/t;let r=e<760;v.narrow=r;let i=e/t;g.uniforms.uOffset.value=r?[0,3.1]:[i>1.5?1.9:1.4,.35],g.uniforms.uShift.value=r?0:i>1.5?1:.6,h.position.z=r?21:i<1.2?13:10.5,g.uniforms.uSize.value=r?3.4:2.5}function b(e){let t=e===`light`;g.uniforms.uColor.value.set(t?`#0f1012`:`#ecebe6`),g.blending=t?1:2,g.uniforms.uAlpha.value=t?.62:.75,g.needsUpdate=!0}function x(e){if(!v.running||(requestAnimationFrame(x),!v.visible))return;let t=Math.min((e-(v.last||e))/1e3,.25),n=Math.min(t,.05);v.last=e;let r=g.uniforms;a||(r.uTime.value+=n),r.uIntro.value<1&&(r.uIntro.value=Math.min(1,r.uIntro.value+t/2.4)),v.morph+=(v.target-v.morph)*(a||v.snap?1:1-Math.exp(-t*3.2)),v.snap=!1,r.uMorph.value=v.morph,v.ptr[0]+=(v.pointer[0]-v.ptr[0])*(1-Math.exp(-n*2.5)),v.ptr[1]+=(v.pointer[1]-v.ptr[1])*(1-Math.exp(-n*2.5)),v.cursor[0]+=(v.pointer[0]-v.cursor[0])*(1-Math.exp(-n*12)),v.cursor[1]+=(v.pointer[1]-v.cursor[1])*(1-Math.exp(-n*12)),v.push+=(v.pushTarget-v.push)*(1-Math.exp(-n*6)),r.uPointer.value=[v.cursor[0],-v.cursor[1]],r.uPush.value=v.push;let i=Math.min(Math.max(v.morph-.6,0),2.4),o=r.uTime.value,s=Math.min(Math.max(v.morph,0),1)*(1-Math.min(Math.max(v.morph-1,0),1));_.rotation.y=v.ptr[0]*.18+Math.sin(o*.12)*.06+i*.16-s*.62;let c=v.narrow?(1-Math.min(Math.max(v.morph,0),1))*.3:0;_.rotation.x=v.ptr[1]*.08+Math.min(i,1)*.2+c,h.position.y=.6+v.ptr[1]*.25,u.render(m,h)}return y(),window.addEventListener(`resize`,y,{passive:!0}),a||(window.matchMedia(`(hover: hover) and (pointer: fine)`),window.addEventListener(`pointermove`,e=>{v.pointer[0]=e.clientX/window.innerWidth*2-1,v.pointer[1]=e.clientY/window.innerHeight*2-1,v.pushTarget=0},{passive:!0}),document.documentElement.addEventListener(`pointerleave`,()=>{v.pushTarget=0})),document.addEventListener(`visibilitychange`,()=>{v.visible=!document.hidden,v.last=0}),requestAnimationFrame(x),{setMorph(e,t=!1){v.target=e,t&&(v.snap=!0,g.uniforms.uIntro.value=1)},setVisible(e){let t=e&&!document.hidden;t!==v.visible&&(v.visible=t,v.last=0)},setTheme:b}}export{f as createFilm};