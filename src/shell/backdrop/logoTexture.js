import { CanvasTexture, SRGBColorSpace } from "three";

const W = 1024;
const H = 548; // 12.74 : 6.82 — same aspect as the logo plane
const FONT_FAMILY = "VT323";
const FONT_WAIT_MS = 1500;

/** Wait for the pixel font, but never longer than FONT_WAIT_MS (falls back to monospace). */
async function ensureFont(px) {
  if (!document.fonts?.load) return;
  const timeout = new Promise((resolve) => setTimeout(resolve, FONT_WAIT_MS));
  try {
    await Promise.race([document.fonts.load(`${px}px ${FONT_FAMILY}`), timeout]);
  } catch {
    // Font failed to load — the canvas falls back to monospace.
  }
}

/** Chamfered badge outline (based.gg-style crest shape). */
function badgePath(ctx, x, y, w, h, c) {
  ctx.beginPath();
  ctx.moveTo(x + c, y);
  ctx.lineTo(x + w - c, y);
  ctx.lineTo(x + w, y + c);
  ctx.lineTo(x + w - c * 1.6, y + h);
  ctx.lineTo(x + c * 1.6, y + h);
  ctx.lineTo(x, y + c);
  ctx.closePath();
}

function drawTerrain(ctx, x, y, w, h, color) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  // Wireframe hills: rows of sine waves + vertical ribs.
  for (let row = 0; row <= 9; row += 1) {
    ctx.beginPath();
    for (let px = 0; px <= w; px += 8) {
      const t = px / w;
      const py =
        y + 14 + row * (h / 9) -
        Math.sin(t * Math.PI * 3 + row * 0.4) * 14 * (1 - row / 12) -
        Math.sin(t * Math.PI * 7) * 5;
      if (px === 0) ctx.moveTo(x + px, py);
      else ctx.lineTo(x + px, py);
    }
    ctx.stroke();
  }
  for (let px = 0; px <= w; px += w / 18) {
    ctx.beginPath();
    ctx.moveTo(x + px, y);
    ctx.lineTo(x + px + (px - w / 2) * 0.15, y + h);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Logo texture: chamfered crest, extruded wordmark, wireframe terrain and a tag pill.
 * Returns synchronously (drawn with whatever font is ready) and redraws once the pixel font loads.
 *
 * @param {{ text: string, tag: string, color: string, fill: string, onUpdate?: () => void }} opts
 */
export function createLogoTexture({ text, tag, color, fill, onUpdate }) {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  let disposed = false;

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.lineJoin = "round";
    const font = `${FONT_FAMILY}, ui-monospace, monospace`;

    // Crest
    badgePath(ctx, 24, 24, W - 48, H - 48, 70);
    ctx.fillStyle = fill;
    ctx.globalAlpha = 0.72;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = color;
    ctx.lineWidth = 6;
    ctx.stroke();
    badgePath(ctx, 44, 44, W - 88, H - 88, 58);
    ctx.lineWidth = 2;
    ctx.stroke();

    // Terrain window
    const tx = 170;
    const ty = 262;
    const tw = W - 340;
    const th = 150;
    drawTerrain(ctx, tx, ty, tw, th, color);
    ctx.lineWidth = 4;
    ctx.strokeRect(tx, ty, tw, th);

    // Extruded wordmark
    ctx.font = `200px ${font}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    const cx = W / 2;
    const by = 238;
    ctx.fillStyle = color;
    for (let d = 12; d > 0; d -= 2) ctx.fillText(text, cx + d, by + d);
    ctx.fillStyle = fill;
    ctx.fillText(text, cx, by);
    ctx.lineWidth = 3;
    ctx.strokeText(text, cx, by);

    // Tag pill
    ctx.font = `64px ${font}`;
    const tagW = ctx.measureText(tag).width + 56;
    const pillX = cx - tagW / 2;
    const pillY = 430;
    ctx.fillStyle = fill;
    ctx.fillRect(pillX, pillY, tagW, 64);
    ctx.lineWidth = 4;
    ctx.strokeRect(pillX, pillY, tagW, 64);
    ctx.fillStyle = color;
    ctx.textBaseline = "middle";
    ctx.fillText(tag, cx, pillY + 34);

    texture.needsUpdate = true;
  }

  draw();
  ensureFont(200).then(() => {
    if (disposed) return;
    draw();
    onUpdate?.();
  });

  return {
    texture,
    dispose() {
      disposed = true;
      texture.dispose();
    },
  };
}
