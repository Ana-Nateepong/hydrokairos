// Bilinear Flood Depth Heatmap Canvas Generator
// Color Ramp (Prompt Section 6C):
//   0–10 cm  -> Low Risk (Green: #22C55E)
//   10–30 cm -> Moderate Risk (Yellow: #EAB308)
//   30–50 cm -> High Risk (Orange: #F97316)
//   > 50 cm  -> Critical Risk (Red: #EF4444)

const lerp = (a, b, t) => a + (b - a) * t;

function depthToRgba(d) {
  if (d < 1.5) return [0, 0, 0, 0];
  if (d < 10) {
    // Low: Green #22C55E (34, 197, 94)
    const t = (d - 1.5) / 8.5;
    return [34, 197, 94, Math.round(50 + t * 85)];
  }
  if (d < 30) {
    // Moderate: Green -> Yellow #EAB308 (234, 179, 8)
    const t = (d - 10) / 20;
    return [
      Math.round(lerp(34, 234, t)),
      Math.round(lerp(197, 179, t)),
      Math.round(lerp(94, 8, t)),
      Math.round(135 + t * 45)
    ];
  }
  if (d < 50) {
    // High: Yellow -> Orange #F97316 (249, 115, 22)
    const t = (d - 30) / 20;
    return [
      Math.round(lerp(234, 249, t)),
      Math.round(lerp(179, 115, t)),
      Math.round(lerp(8, 22, t)),
      Math.round(180 + t * 30)
    ];
  }
  // Critical: Orange -> Red #EF4444 (239, 68, 68)
  const t = Math.min(1, (d - 50) / 28);
  return [
    Math.round(lerp(249, 239, t)),
    Math.round(lerp(115, 68, t)),
    Math.round(lerp(22, 68, t)),
    Math.round(210 + t * 25)
  ];
}

export function buildSmoothHeatmapUrl(field, size, showDepth, showUnc, uncertainty = 0) {
  if (typeof document === "undefined" || !field || !size || (!showDepth && !showUnc)) return null;
  const W = 320;
  const H = 180;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const img = ctx.createImageData(W, H);
  const data = img.data;

  for (let py = 0; py < H; py++) {
    const gy = Math.max(0, Math.min(size - 1, ((py + 0.5) * size) / H - 0.5));
    const y0 = Math.floor(gy);
    const y1 = Math.min(size - 1, y0 + 1);
    const ty = gy - y0;
    for (let px = 0; px < W; px++) {
      const gx = Math.max(0, Math.min(size - 1, ((px + 0.5) * size) / W - 0.5));
      const x0 = Math.floor(gx);
      const x1 = Math.min(size - 1, x0 + 1);
      const tx = gx - x0;

      const d = lerp(
        lerp(field[y0 * size + x0], field[y0 * size + x1], tx),
        lerp(field[y1 * size + x0], field[y1 * size + x1], tx),
        ty
      );

      const idx = (py * W + px) * 4;
      if (showDepth) {
        const [r, g, b, a] = depthToRgba(d);
        data[idx] = r;
        data[idx + 1] = g;
        data[idx + 2] = b;
        data[idx + 3] = showUnc ? Math.round(a * 0.74) : a;
      }

      if (showUnc && Math.abs(d - 10) <= uncertainty && (px + py) % 4 === 0) {
        data[idx] = 0;
        data[idx + 1] = 166;
        data[idx + 2] = 199;
        data[idx + 3] = 165;
      }
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL("image/png");
}
