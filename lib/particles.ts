import { MONTHS } from "./data";

// Logical canvas 1000 × 840. Keep the chart scale identical to the HTML labels.
const peak = Math.max(...MONTHS.map((m) => m.contactsPerDay));
const inks = ["#8b260b80", "#db3909b5", "#ff4c0d", "#ff6416", "#ff9b37", "#ffdb9a"];
type Point = {
  x: number;
  y: number;
  z: number;
  dx: number;
  dy: number;
  tx: number;
  ty: number;
  size: number;
  column: number;
};

export function createCloud(canvas: HTMLCanvasElement, compact: boolean) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  let seed = 923;
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const groups: Point[][] = inks.map(() => []);
  const threads: Point[][] = [];
  const flares: Point[] = [];
  const count = compact ? 7000 : 17800;
  const tau = Math.PI * 2;
  // Sample three folded ribbons. Edge-biased strands catch the light,
  // with a wider halo of sparks peeling away from the folded surfaces.
  const strands = compact ? 50 : 86;
  const length = Math.ceil(count / (3 * strands));
  for (let part = 0; part < 3; part++) {
    for (let j = 0; j < strands; j++) {
      const thread: Point[] = [];
      const u = j / (strands - 1);
      const edge = Math.abs(u - 0.5) * 2;
      const phase = rand() * tau;
      const haze = j % 5 === 1;
      for (let k = 0; k < length; k++) {
        const t = (k + rand()) / length;
        const twist = Math.sin((t + 0.05) * Math.PI);
        const scatter = haze ? Math.pow(rand(), 3) * 135 : 2.8;
        const v = (u - 0.5) * 119;
        const curl = twist * Math.sin(phase + t * 4) * scatter;
        const lift = Math.sin(u * Math.PI) * twist;
        const spine = part === 0 ? -107 - 132 * t : part === 1 ? -107 + 214 * t : 239 - 132 * t;
        const x =
          spine +
          v +
          curl +
          (rand() - 0.5) * scatter +
          twist * (part === 1 ? -22 : 16) * Math.cos(u * 3 + t * 3);
        const y = (t - 0.5) * 408 - x * 0.13 + (rand() - 0.5) * scatter + curl * 0.33;
        const z =
          (part === 1 ? 1 : -1) * lift * 69 + Math.cos(t * 5 + part) * v * 0.62 + scatter * (rand() - 0.5);
        const bright =
          Math.pow(edge, 6) * 2.7 +
          Math.sin(u * 34 + part * 2 + t * 4) * 0.74 +
          Math.cos(t * 6 + part) * 0.56 +
          rand() * 2.8 +
          (part === 1 ? 0.52 : 0);
        const tone = Math.max(0, Math.min(5, Math.floor(bright - (haze ? 1 : 0))));
        const column = Math.floor(rand() * 3);
        const tx = 310 + 190 * column + (rand() - 0.5) * 108;
        const ty = 635 - (rand() * 400 * MONTHS[column].contactsPerDay) / peak;
        const point = {
          x,
          y,
          z,
          tx,
          ty,
          column,
          dx: (rand() - 0.5) * 240 + Math.sin(t * 6 + part) * 105,
          dy: (rand() - 0.5) * 220 + Math.cos(t * 6 + part) * 95,
          size: (compact ? 1.58 : 1) * (0.78 + rand() * 1.65 + (rand() > 0.985 ? 2.3 : 0)),
        };
        groups[tone].push(point);
        if (!haze) thread.push(point);
        if (tone > 3 && rand() > 0.991) flares.push(point);
      }
      if (!haze) threads.push(thread);
    }
  }
  // Ambient pinpricks are separate from the mark so the silhouette stays crisp.
  for (let i = 0; i < count * 0.09; i++) {
    const x = (rand() - 0.5) * 975,
      y = (rand() - 0.5) * 800;
    groups[i % 4].push({
      x,
      y,
      z: rand() * 150,
      dx: x * 0.34,
      dy: y * 0.34,
      tx: 500 + x,
      ty: y + 420,
      column: -1,
      size: 0.7 + rand() ** 5 * 3,
    });
  }
  const glow = createGlow();
  return (progress: number, rx: number, ry: number, active: number) => {
    const scale = canvas.width / 1000;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, 1000, 840);
    const blend = progress * progress * (3 - 2 * progress);
    const burst = 4 * blend * (1 - blend);
    const yaw = 0.24 + rx * 0.29,
      pitch = -0.18 + ry * 0.24;
    const cy = Math.cos(yaw),
      sy = Math.sin(yaw),
      cx = Math.cos(pitch),
      sx = Math.sin(pitch);
    // Trace the fibres in perspective, with brighter filaments along the edges.
    if (blend < 0.55) {
      ctx.globalAlpha = Math.max(0, 1 - blend / 0.55);
      ctx.globalCompositeOperation = "lighter";
      const project = (p: Point) => {
        const z = p.z * cy - p.x * sy;
        const depth = 1500 / (1500 - z * cx - p.y * sx);
        return [500 + (p.x * cy + p.z * sy) * depth, 420 + (p.y * cx - z * sx) * depth];
      };
      for (let j = 0; j < threads.length; j++) {
        const thread = threads[j];
        const edge = j % 9 === 1;
        ctx.beginPath();
        for (let k = 0; k < thread.length; k += 3) {
          const [x, y] = project(thread[k]);
          ctx.lineTo(x, y);
        }
        ctx.lineWidth = edge ? 1.15 : compact ? 2 : 1.4;
        ctx.strokeStyle = edge ? "#ff772982" : "#ff4a0a3d";
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    for (let i = 0; i < groups.length; i++) {
      ctx.fillStyle = inks[i];
      const points = groups[i];
      for (let j = 0; j < points.length; j++) {
        const p = points[j];
        const x = p.x * cy + p.z * sy;
        const z = p.z * cy - p.x * sy;
        const depth = 1500 / (1500 - z * cx - p.y * sx);
        const px = (500 + x * depth) * (1 - blend) + p.tx * blend + burst * p.dx;
        const py = (420 + (p.y * cx - z * sx) * depth) * (1 - blend) + p.ty * blend + burst * p.dy;
        const size = p.size * (1 - blend * (p.column === active ? 0.03 : p.column < 0 ? 0.96 : 0.46));
        ctx.fillRect(px, py, size, size);
      }
    }
    if (blend < 0.4) {
      ctx.globalAlpha = 1 - blend / 0.4;
      for (let i = 0; i < flares.length; i++) {
        const p = flares[i],
          z = p.z * cy - p.x * sy;
        const depth = 1500 / (1500 - z * cx - p.y * sx);
        const x = 500 + (p.x * cy + p.z * sy) * depth,
          y = 420 + (p.y * cx - z * sx) * depth;
        const radius = i % 7 === 0 ? 74 : 29;
        ctx.drawImage(glow, x - radius, y - radius, radius * 2, radius * 2);
      }
      ctx.globalAlpha = 1;
    }
    ctx.globalCompositeOperation = "source-over";
  };
}

export function createGlow() {
  // Rasterise each falloff once. Creating a shader per spark during the
  // first scroll can stall the compositor even when JavaScript is idle.
  const glow = document.createElement("canvas");
  glow.width = glow.height = 128;
  const glowCtx = glow.getContext("2d")!;
  const halo = glowCtx.createRadialGradient(64, 64, 0, 64, 64, 64);
  halo.addColorStop(0, "#fff4ba");
  halo.addColorStop(0.045, "#ff9e4d");
  halo.addColorStop(0.18, "#ff5e104f");
  halo.addColorStop(1, "#ff3b0000");
  glowCtx.fillStyle = halo;
  glowCtx.fillRect(0, 0, 128, 128);
  return glow;
}
