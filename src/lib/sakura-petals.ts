export type SakuraDepth = "bg" | "mid" | "fg";
export type SakuraVariant = 0 | 1 | 2 | 3;

/**
 * Anatomically asymmetric cherry blossom hero petal silhouette (viewBox 0 0 320 380):
 * soft rounded upper lobes, delicate organic apical notch, gentle curvature,
 * and a slightly tapered base.
 */
export const HERO_SAKURA_PETAL_PATH =
  "M 160 352 C 138 318, 92 272, 68 208 C 48 154, 52 96, 86 58 C 110 32, 138 30, 154 54 C 158 60, 161 62, 165 56 C 184 30, 216 34, 238 62 C 268 100, 270 158, 248 212 C 224 274, 180 318, 160 352 Z";

export const HERO_SAKURA_VEINS = {
  central: "M 160 342 C 158 258, 159 162, 161 72",
  left: "M 159 278 C 136 226, 114 166, 102 98",
  right: "M 160 270 C 186 220, 208 162, 218 100",
};

export interface SakuraPalette {
  colors: readonly string[];
  veinColor: string;
}

export const SAKURA_MORNING_PALETTE: SakuraPalette = {
  colors: [
    "#F8C8D4", // Core Sakura Morning petal
    "#F4B5C6", // Soft rose blossom
    "#FADBE3", // Pale morning petal
    "#EBA4B8", // Restrained warm sakura
    "#F6C1CE", // Delicate blush
  ],
  veinColor: "rgba(194, 65, 106, 0.16)",
};

export const YOZAKURA_PALETTE: SakuraPalette = {
  colors: [
    "#F4A7B9", // Core Yozakura blossom
    "#F8C8D4", // Soft moonlit petal
    "#E58FA5", // Deep evening sakura
    "#D98299", // Muted dusk rose
    "#F1B4C3", // Gentle night blossom
  ],
  veinColor: "rgba(46, 42, 68, 0.24)",
};

export interface SakuraPetal {
  x: number;
  y: number;
  vx: number;
  size: number;
  depth: SakuraDepth;
  variant: SakuraVariant;
  speedY: number;
  baseDriftX: number;
  rotation: number;
  rotationSpeed: number;
  tilt: number;
  tiltSpeed: number;
  swayFreq1: number;
  swayFreq2: number;
  swayPhase1: number;
  swayPhase2: number;
  swayAmp: number;
  windSensitivity: number;
  meanderSpeed: number;
  opacity: number;
  color: string;
  veinColor: string;
  edgeBias: "left" | "right" | null;
}

const SPRITE_SIZE = 72;
const SPRITE_HALF = SPRITE_SIZE / 2;
const spriteCache = new Map<string, HTMLCanvasElement>();

export function getSakuraDpr(): number {
  if (typeof window === "undefined") return 1;
  return Math.min(window.devicePixelRatio || 1, 1.25);
}

/**
 * Draws an organic cherry blossom petal silhouette with a rounded upper edge,
 * subtle apical sakura notch, asymmetric curvature, and tapered base.
 */
function traceSakuraPetal(
  ctx: CanvasRenderingContext2D,
  variant: SakuraVariant,
  s: number,
  color: string,
  veinColor: string
): void {
  ctx.fillStyle = color;
  ctx.strokeStyle = veinColor;
  ctx.lineWidth = Math.max(0.6, s * 0.045);
  ctx.lineCap = "round";

  const asym = variant === 0 ? 0.08 : variant === 1 ? -0.1 : variant === 2 ? 0.05 : -0.04;
  const widthFactor = variant === 2 ? 0.62 : variant === 3 ? 0.84 : 0.74;
  const w = s * widthFactor;

  ctx.beginPath();
  // Tapered base
  ctx.moveTo(0, s * 0.92);
  // Left organic curve up to rounded upper lobe
  ctx.bezierCurveTo(
    -w * (0.65 - asym),
    s * 0.48,
    -w * (1.05 - asym),
    -s * 0.22,
    -w * 0.42,
    -s * 0.84
  );
  // Characteristic delicate sakura apical notch
  ctx.quadraticCurveTo(-w * 0.14, -s * 0.94, 0, -s * 0.68);
  ctx.quadraticCurveTo(w * 0.16, -s * 0.94, w * 0.44, -s * 0.82);
  // Right organic curve back down to tapered base
  ctx.bezierCurveTo(
    w * (1.04 + asym),
    -s * 0.2,
    w * (0.64 + asym),
    s * 0.48,
    0,
    s * 0.92
  );
  ctx.closePath();
  ctx.fill();

  // Subtle central botanical crease
  ctx.beginPath();
  ctx.moveTo(0, s * 0.72);
  ctx.quadraticCurveTo(w * asym * 0.5, 0, 0, -s * 0.52);
  ctx.stroke();
}

function getPetalSprite(
  variant: SakuraVariant,
  color: string,
  veinColor: string
): HTMLCanvasElement | null {
  if (typeof document === "undefined") return null;
  const key = `${variant}|${color}|${veinColor}`;
  const cached = spriteCache.get(key);
  if (cached) return cached;

  const canvas = document.createElement("canvas");
  canvas.width = SPRITE_SIZE;
  canvas.height = SPRITE_SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.translate(SPRITE_HALF, SPRITE_HALF);
  traceSakuraPetal(ctx, variant, SPRITE_HALF * 0.72, color, veinColor);
  spriteCache.set(key, canvas);
  return canvas;
}

function pickEdgeX(width: number, side: "left" | "right"): number {
  const band = Math.max(40, width * (width < 768 ? 0.22 : 0.26));
  return side === "left"
    ? Math.random() * band
    : width - Math.random() * band;
}

export function createSakuraPetal(
  width: number,
  height: number,
  depth: SakuraDepth,
  palette: SakuraPalette,
  index: number
): SakuraPetal {
  const depthCfg =
    depth === "bg"
      ? { sizeMin: 8, sizeSpan: 5, speedMin: 20, speedSpan: 14, opMin: 0.35, opSpan: 0.22, ampMin: 10, ampSpan: 10 }
      : depth === "mid"
      ? { sizeMin: 13, sizeSpan: 7, speedMin: 32, speedSpan: 18, opMin: 0.58, opSpan: 0.24, ampMin: 16, ampSpan: 14 }
      : { sizeMin: 19, sizeSpan: 9, speedMin: 48, speedSpan: 24, opMin: 0.78, opSpan: 0.2, ampMin: 22, ampSpan: 16 };

  // Foreground petals favor outer edges to keep central Ma open
  const edgeBias: "left" | "right" | null =
    depth === "fg" ? (index % 2 === 0 ? "left" : "right") : null;

  const x = edgeBias ? pickEdgeX(width, edgeBias) : Math.random() * width;
  const y = Math.random() * height;

  return {
    x,
    y,
    vx: 0,
    size: depthCfg.sizeMin + Math.random() * depthCfg.sizeSpan,
    depth,
    variant: (index % 4) as SakuraVariant,
    speedY: depthCfg.speedMin + Math.random() * depthCfg.speedSpan,
    baseDriftX: (Math.random() - 0.35) * 12,
    rotation: Math.random() * Math.PI * 2,
    rotationSpeed: (Math.random() - 0.5) * 0.85,
    tilt: Math.random() * Math.PI * 2,
    tiltSpeed: 0.65 + Math.random() * 1.15,
    swayFreq1: 0.45 + Math.random() * 0.6,
    swayFreq2: 0.95 + Math.random() * 0.8,
    swayPhase1: Math.random() * Math.PI * 2,
    swayPhase2: Math.random() * Math.PI * 2,
    swayAmp: depthCfg.ampMin + Math.random() * depthCfg.ampSpan,
    windSensitivity: 0.72 + Math.random() * 0.65,
    meanderSpeed: 0.2 + Math.random() * 0.28,
    opacity: depthCfg.opMin + Math.random() * depthCfg.opSpan,
    color: palette.colors[index % palette.colors.length],
    veinColor: palette.veinColor,
    edgeBias,
  };
}

export function stepSakuraPetal(
  petal: SakuraPetal,
  elapsedSec: number,
  dt: number,
  windGust: number,
  width: number,
  height: number
): void {
  const wave =
    Math.sin(elapsedSec * petal.swayFreq1 + petal.swayPhase1) * petal.swayAmp +
    Math.cos(elapsedSec * petal.swayFreq2 + petal.swayPhase2) * (petal.swayAmp * 0.4);

  const meander = Math.sin(elapsedSec * petal.meanderSpeed + petal.swayPhase2) * 7;
  const depthWind = petal.depth === "fg" ? 28 : petal.depth === "mid" ? 18 : 10;

  const buoyancy = Math.abs(wave) * 0.1;
  petal.y += (petal.speedY - buoyancy) * dt;

  const targetVx =
    wave + petal.baseDriftX + meander + windGust * depthWind * petal.windSensitivity;

  petal.vx += (targetVx - petal.vx) * Math.min(1, 3.2 * dt);
  petal.x += petal.vx * dt;

  petal.rotation += (petal.rotationSpeed + petal.vx * 0.009) * dt;
  petal.tilt += petal.tiltSpeed * dt;

  const pad = petal.size * 2.5;
  if (petal.y > height + pad) {
    petal.y = -pad - Math.random() * 24;
    petal.x = petal.edgeBias
      ? pickEdgeX(width, petal.edgeBias)
      : Math.random() * width;
    petal.vx = 0;
    return;
  }

  if (petal.x < -pad * 1.5) petal.x = width + pad;
  else if (petal.x > width + pad * 1.5) petal.x = -pad;
}

export function drawSakuraPetal(
  ctx: CanvasRenderingContext2D,
  petal: SakuraPetal,
  viewportHeight: number,
  opacityScale = 1
): void {
  const s = petal.size;
  const flutterScaleY = 0.48 + 0.52 * Math.abs(Math.cos(petal.tilt));

  const edgeFade = Math.max(32, s * 3.2);
  let boundaryFade = 1;
  if (petal.y < edgeFade) {
    boundaryFade = Math.max(0, (petal.y + s * 2) / (edgeFade + s * 2));
  } else if (petal.y > viewportHeight - edgeFade) {
    boundaryFade = Math.max(
      0,
      (viewportHeight + s * 2 - petal.y) / (edgeFade + s * 2)
    );
  }

  const alpha = Math.max(0, Math.min(1, petal.opacity * opacityScale * boundaryFade));
  if (alpha <= 0.005) return;

  const sprite = getPetalSprite(petal.variant, petal.color, petal.veinColor);
  ctx.save();
  ctx.translate(petal.x, petal.y);
  ctx.rotate(petal.rotation);
  ctx.scale(1, flutterScaleY);
  ctx.globalAlpha = alpha;

  if (sprite) {
    const r = s / 0.72;
    ctx.drawImage(sprite, -r, -r, r * 2, r * 2);
  } else {
    traceSakuraPetal(ctx, petal.variant, s, petal.color, petal.veinColor);
  }

  ctx.restore();
}
