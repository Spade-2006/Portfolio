/**
 * Shared Organic Autumn Leaf Physics & Botanical Canvas Renderer
 * Frame-rate independent (delta-time in seconds) with zero per-frame allocations,
 * smooth boundary fades, organic dual-harmonic wind gusts, and 3D flutter.
 */

export type LeafShape = "maple" | "oak" | "birch";
export type LeafDepth = "far" | "mid" | "near";

export interface AutumnLeaf {
  x: number;
  y: number;
  vx: number;            // smoothed horizontal velocity (px / sec)
  size: number;
  depth: LeafDepth;
  shape: LeafShape;
  speedY: number;        // px / sec
  baseDriftX: number;    // px / sec
  rotation: number;      // radians
  rotationSpeed: number; // rad / sec
  tilt: number;          // radians (3D banking phase)
  tiltSpeed: number;     // rad / sec
  swayFreq1: number;     // rad / sec
  swayFreq2: number;     // rad / sec
  swayPhase1: number;
  swayPhase2: number;
  swayAmp: number;       // px / sec horizontal sway amplitude
  meanderSpeed: number;  // slow directional drift modulation
  opacity: number;
  color: string;
  veinColor: string;
  edgeSide?: "left" | "right";
}

export interface LeafPalette {
  colors: string[];
  veinColor: string;
}

export const LIGHT_LEAF_PALETTE: LeafPalette = {
  colors: [
    "#C2410C", // Burnt orange
    "#D9531E", // Autumn ember
    "#B45309", // Deep amber
    "#D97706", // Golden amber
    "#CA8A04", // Warm ochre gold
    "#7C4A2D", // Subtle russet brown
    "#8C583A", // Warm chestnut brown
  ],
  veinColor: "rgba(59, 35, 20, 0.22)",
};

export const DARK_LEAF_PALETTE: LeafPalette = {
  colors: [
    "#E8742A", // Glowing burnt orange
    "#C2410C", // Deep terracotta
    "#F2B544", // Harvest golden yellow
    "#D97706", // Warm amber
    "#E5A024", // Honey gold
    "#8C583A", // Subtle warm brown
    "#A86B43", // Toasted sienna brown
  ],
  veinColor: "rgba(28, 20, 16, 0.34)",
};

export interface CreateLeafOptions {
  width: number;
  height: number;
  depth: LeafDepth;
  palette: LeafPalette;
  expressive?: boolean;
  edgeOnly?: boolean;
  startAtTop?: boolean;
  index?: number;
}

const SHAPES: LeafShape[] = ["maple", "oak", "birch"];
const SPRITE_SIZE = 96;
const SPRITE_HALF = SPRITE_SIZE / 2;
const leafSpriteCache = new Map<string, HTMLCanvasElement>();

export function getLeafDpr(): number {
  if (typeof window === "undefined") return 1;
  return Math.min(window.devicePixelRatio || 1, 1.25);
}

function renderLeafPath(
  ctx: CanvasRenderingContext2D,
  shape: LeafShape,
  s: number,
  color: string,
  veinColor: string
): void {
  ctx.fillStyle = color;
  ctx.strokeStyle = veinColor;
  ctx.lineWidth = Math.max(0.75, s * 0.055);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  ctx.beginPath();

  if (shape === "maple") {
    ctx.moveTo(0, s * 0.95);
    ctx.lineTo(s * 0.08, s * 0.52);
    ctx.lineTo(s * 0.46, s * 0.58);
    ctx.lineTo(s * 0.34, s * 0.25);
    ctx.lineTo(s * 0.88, s * 0.14);
    ctx.lineTo(s * 0.58, -s * 0.1);
    ctx.lineTo(s * 0.72, -s * 0.38);
    ctx.lineTo(s * 0.28, -s * 0.34);
    ctx.lineTo(0, -s * 0.96);
    ctx.lineTo(-s * 0.28, -s * 0.34);
    ctx.lineTo(-s * 0.72, -s * 0.38);
    ctx.lineTo(-s * 0.58, -s * 0.1);
    ctx.lineTo(-s * 0.88, s * 0.14);
    ctx.lineTo(-s * 0.34, s * 0.25);
    ctx.lineTo(-s * 0.46, s * 0.58);
    ctx.lineTo(-s * 0.08, s * 0.52);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(0, s * 1.12);
    ctx.lineTo(0, -s * 0.8);
    ctx.moveTo(0, s * 0.2);
    ctx.lineTo(s * 0.55, -s * 0.05);
    ctx.moveTo(0, s * 0.2);
    ctx.lineTo(-s * 0.55, -s * 0.05);
    ctx.stroke();
  } else if (shape === "oak") {
    ctx.moveTo(0, s * 0.9);
    ctx.bezierCurveTo(s * 0.42, s * 0.7, s * 0.52, s * 0.4, s * 0.32, s * 0.25);
    ctx.bezierCurveTo(s * 0.65, s * 0.12, s * 0.65, -s * 0.15, s * 0.34, -s * 0.28);
    ctx.bezierCurveTo(s * 0.52, -s * 0.52, s * 0.34, -s * 0.82, 0, -s * 0.96);
    ctx.bezierCurveTo(-s * 0.34, -s * 0.82, -s * 0.52, -s * 0.52, -s * 0.34, -s * 0.28);
    ctx.bezierCurveTo(-s * 0.65, -s * 0.15, -s * 0.65, s * 0.12, -s * 0.32, s * 0.25);
    ctx.bezierCurveTo(-s * 0.52, s * 0.4, -s * 0.42, s * 0.7, 0, s * 0.9);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(0, s * 1.1);
    ctx.lineTo(0, -s * 0.84);
    ctx.moveTo(0, s * 0.1);
    ctx.lineTo(s * 0.32, -s * 0.12);
    ctx.moveTo(0, -s * 0.22);
    ctx.lineTo(-s * 0.3, -s * 0.42);
    ctx.stroke();
  } else {
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.58, -s * 0.35, s * 0.56, s * 0.42, 0, s * 0.92);
    ctx.bezierCurveTo(-s * 0.56, s * 0.42, -s * 0.58, -s * 0.35, 0, -s);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(0, s * 1.12);
    ctx.lineTo(0, -s * 0.85);
    ctx.moveTo(0, s * 0.25);
    ctx.lineTo(s * 0.26, 0);
    ctx.moveTo(0, -s * 0.1);
    ctx.lineTo(-s * 0.24, -s * 0.34);
    ctx.stroke();
  }
}

function getLeafSprite(
  shape: LeafShape,
  color: string,
  veinColor: string
): HTMLCanvasElement | null {
  if (typeof document === "undefined") return null;
  const key = `${shape}|${color}|${veinColor}`;
  const cached = leafSpriteCache.get(key);
  if (cached) return cached;

  const sprite = document.createElement("canvas");
  sprite.width = SPRITE_SIZE;
  sprite.height = SPRITE_SIZE;
  const sCtx = sprite.getContext("2d");
  if (!sCtx) return null;

  sCtx.translate(SPRITE_HALF, SPRITE_HALF);
  renderLeafPath(sCtx, shape, SPRITE_HALF * 0.78, color, veinColor);
  leafSpriteCache.set(key, sprite);
  return sprite;
}

function pickEdgeX(width: number, side: "left" | "right"): number {
  const marginRatio = width < 768 ? 0.08 : 0.13;
  const band = Math.max(24, width * marginRatio);
  return side === "left" ? Math.random() * band : width - Math.random() * band;
}

export function createAutumnLeaf({
  width,
  height,
  depth,
  palette,
  expressive = false,
  edgeOnly = false,
  startAtTop = false,
  index = 0,
}: CreateLeafOptions): AutumnLeaf {
  const shape = SHAPES[(index + Math.floor(Math.random() * 3)) % SHAPES.length];
  const color = palette.colors[Math.floor(Math.random() * palette.colors.length)];

  const depthConfig = {
    far: {
      sizeMin: expressive ? 9 : 8.5,
      sizeSpan: expressive ? 5 : 4,
      speedMin: expressive ? 22 : 17,
      speedSpan: expressive ? 16 : 11,
      opacityMin: expressive ? 0.24 : 0.22,
      opacitySpan: expressive ? 0.16 : 0.14,
      ampMin: 12,
      ampSpan: 14,
    },
    mid: {
      sizeMin: expressive ? 13 : 12,
      sizeSpan: expressive ? 6 : 5,
      speedMin: expressive ? 34 : 26,
      speedSpan: expressive ? 22 : 16,
      opacityMin: expressive ? 0.36 : 0.30,
      opacitySpan: expressive ? 0.22 : 0.16,
      ampMin: 18,
      ampSpan: 18,
    },
    near: {
      sizeMin: expressive ? 17 : 15.5,
      sizeSpan: expressive ? 7.5 : 6,
      speedMin: expressive ? 46 : 36,
      speedSpan: expressive ? 24 : 18,
      opacityMin: expressive ? 0.52 : 0.36,
      opacitySpan: expressive ? 0.26 : 0.18,
      ampMin: 24,
      ampSpan: 22,
    },
  }[depth];

  const edgeSide = edgeOnly ? (index % 2 === 0 ? "left" : "right") : undefined;
  const x = edgeSide ? pickEdgeX(width, edgeSide) : Math.random() * width;
  const y = startAtTop
    ? -24 - Math.random() * (height * 0.28)
    : Math.random() * (height + 48) - 24;

  return {
    x,
    y,
    vx: 0,
    size: depthConfig.sizeMin + Math.random() * depthConfig.sizeSpan,
    depth,
    shape,
    speedY: depthConfig.speedMin + Math.random() * depthConfig.speedSpan,
    baseDriftX: (Math.random() - 0.35) * (expressive ? 18 : 11),
    rotation: Math.random() * Math.PI * 2,
    rotationSpeed: (Math.random() - 0.5) * (expressive ? 1.15 : 0.72),
    tilt: Math.random() * Math.PI * 2,
    tiltSpeed: 0.7 + Math.random() * 1.1,
    swayFreq1: 0.5 + Math.random() * 0.65,
    swayFreq2: 1.05 + Math.random() * 0.85,
    swayPhase1: Math.random() * Math.PI * 2,
    swayPhase2: Math.random() * Math.PI * 2,
    swayAmp: depthConfig.ampMin + Math.random() * depthConfig.ampSpan,
    meanderSpeed: 0.22 + Math.random() * 0.26,
    opacity: depthConfig.opacityMin + Math.random() * depthConfig.opacitySpan,
    color,
    veinColor: palette.veinColor,
    edgeSide,
  };
}

/**
 * Advances a leaf's physics in-place using delta-time (seconds).
 */
export function stepAutumnLeaf(
  leaf: AutumnLeaf,
  elapsedSec: number,
  dt: number,
  windGust: number,
  width: number,
  height: number,
  edgeOnly = false,
  scrollParallaxY = 0
): void {
  const wave =
    Math.sin(elapsedSec * leaf.swayFreq1 + leaf.swayPhase1) * leaf.swayAmp +
    Math.cos(elapsedSec * leaf.swayFreq2 + leaf.swayPhase2) * (leaf.swayAmp * 0.42);

  // Subtle slow direction change per leaf so paths feel organic rather than mechanical
  const meander = Math.sin(elapsedSec * leaf.meanderSpeed + leaf.swayPhase2) * 8;
  const windFactor = leaf.depth === "near" ? 26 : leaf.depth === "mid" ? 16 : 9;
  const parallaxFactor = leaf.depth === "near" ? 0.14 : leaf.depth === "mid" ? 0.08 : 0.03;

  // Lift slightly when catching a strong cross-breeze wave
  const verticalBuoyancy = Math.abs(wave) * 0.12;
  leaf.y += (leaf.speedY - verticalBuoyancy) * dt - scrollParallaxY * parallaxFactor;

  // Gently curve edge leaves back into their side margin instead of abrupt wrapping
  let edgeRestore = 0;
  if (edgeOnly && leaf.edgeSide) {
    const marginRatio = width < 768 ? 0.08 : 0.13;
    const band = Math.max(24, width * marginRatio);
    const targetX = leaf.edgeSide === "left" ? band * 0.5 : width - band * 0.5;
    edgeRestore = (targetX - leaf.x) * 0.35;
  }

  const targetVx = wave + leaf.baseDriftX + meander + windGust * windFactor + edgeRestore;
  // Low-pass filter horizontal velocity so direction reversals feel fluid and aerodynamic
  leaf.vx += (targetVx - leaf.vx) * Math.min(1, 3.4 * dt);
  leaf.x += leaf.vx * dt;

  // Rotational flutter coupled gently to smoothed horizontal velocity
  leaf.rotation += (leaf.rotationSpeed + leaf.vx * 0.01) * dt;
  leaf.tilt += leaf.tiltSpeed * dt;

  const pad = leaf.size * 2.5;
  if (leaf.y > height + pad) {
    leaf.y = -pad;
    leaf.x = leaf.edgeSide ? pickEdgeX(width, leaf.edgeSide) : Math.random() * width;
    leaf.vx = 0;
    return;
  }

  if (leaf.y < -pad * 1.6) {
    leaf.y = height + pad * 0.8;
    return;
  }

  if (!edgeOnly) {
    if (leaf.x < -pad * 1.4) leaf.x = width + pad;
    else if (leaf.x > width + pad * 1.4) leaf.x = -pad;
  }
}

export function drawAutumnLeaf(
  ctx: CanvasRenderingContext2D,
  leaf: AutumnLeaf,
  viewportHeight: number,
  opacityScale = 1
): void {
  const s = leaf.size;
  const flutterScaleY = 0.5 + 0.5 * Math.abs(Math.cos(leaf.tilt));

  // Smooth fade-in at top boundary and fade-out at bottom boundary
  const edgeFadeZone = Math.max(36, s * 3.5);
  let boundaryFade = 1;
  if (leaf.y < edgeFadeZone) {
    boundaryFade = Math.max(0, (leaf.y + s * 2) / (edgeFadeZone + s * 2));
  } else if (leaf.y > viewportHeight - edgeFadeZone) {
    boundaryFade = Math.max(0, (viewportHeight + s * 2 - leaf.y) / (edgeFadeZone + s * 2));
  }

  const alpha = Math.max(0, Math.min(1, leaf.opacity * opacityScale * boundaryFade));
  if (alpha <= 0.005) return;

  const sprite = getLeafSprite(leaf.shape, leaf.color, leaf.veinColor);

  ctx.save();
  ctx.translate(leaf.x, leaf.y);
  ctx.rotate(leaf.rotation);
  ctx.scale(1, flutterScaleY);
  ctx.globalAlpha = alpha;

  if (sprite) {
    const drawRadius = s / 0.78;
    ctx.drawImage(sprite, -drawRadius, -drawRadius, drawRadius * 2, drawRadius * 2);
  } else {
    renderLeafPath(ctx, leaf.shape, s, leaf.color, leaf.veinColor);
  }

  ctx.restore();
}
