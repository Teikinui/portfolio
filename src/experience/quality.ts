export type Quality = {
  tier: 'high' | 'mid' | 'low';
  /** pièces instanciées : 3 027 suffisent au chiffre clé, tout le reste serait calculé pour rien */
  blocks: number;
  density: number;
  /** modèles complets ou allégés */
  fine: boolean;
  /** densité de pixels maximale, et budget en mégapixels : sur un grand écran, la 3D est calculée un peu plus petite (le texte reste net) */
  dpr: number;
  pixels: number;
  bevel: boolean;
  shadows: number;
  ao: boolean;
  dof: boolean;
  mirror: boolean;
  msaa: number;
};

export const TIERS: Record<Quality['tier'], Quality> = {
  high: { tier: 'high', blocks: 3060, density: 1, fine: true, dpr: 1.75, pixels: 5.2, bevel: true, shadows: 2048, ao: true, dof: true, mirror: true, msaa: 4 },
  // Sans ombres de contact : elles coûtaient plus cher que la pleine résolution, et l'image étirée crénelait le relief
  mid: { tier: 'mid', blocks: 3060, density: 0.85, fine: true, dpr: 1.5, pixels: 4.1, bevel: true, shadows: 1024, ao: false, dof: false, mirror: true, msaa: 2 },
  low: { tier: 'low', blocks: 3040, density: 0.62, fine: false, dpr: 1.5, pixels: 1.3, bevel: false, shadows: 0, ao: false, dof: false, mirror: false, msaa: 2 },
};

export const pixelRatio = (q: Quality, w: number, h: number) => Math.max(0.65, Math.min(devicePixelRatio, q.dpr, Math.sqrt((q.pixels * 1e6) / (w * h))));

/** Choix initial prudent. Le moniteur de performance ajuste ensuite la résolution. */
export function detectTier(): Quality['tier'] | null {
  const forced = new URLSearchParams(location.search).get('q');
  if (forced === 'high' || forced === 'mid' || forced === 'low') return forced;
  let renderer = '';
  try {
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: false });
    if (!gl) return null;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    renderer = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER)).toLowerCase();
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    return null;
  }
  if (/swiftshader|llvmpipe|software|basic render/.test(renderer)) return null;
  const touch = matchMedia('(pointer: coarse)').matches;
  if (touch || Math.min(screen.width, screen.height) < 700) return 'low';
  if (/rtx|radeon rx|apple m[1-9]|geforce gtx 1[0-9]{3}|arc a[0-9]/.test(renderer)) return 'high';
  if (/(intel|hd graphics|uhd|iris|mali|adreno|vega)/.test(renderer)) return (navigator.hardwareConcurrency ?? 4) >= 8 ? 'mid' : 'low';
  return 'mid';
}
