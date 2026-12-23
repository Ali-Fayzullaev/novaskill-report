import { EVENING, SLIDER, SPEED } from "./data";
import { createGlow } from "./particles";

const sizes = {
  time: [640, 220],
  ring: [400, 400],
  contacts: [420, 420],
  team: [720, 210],
};
export type Scene = keyof typeof sizes;
const tau = Math.PI * 2;
const colors = ["#bd360e", "#ff4b09", "#ff6615", "#ff9433", "#ffe39c"];
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const sweep = (tau * EVENING.sharePct) / 100;
const { hours, minutes } = SPEED.medianFirstTouch;
type Spark = {
  x: number;
  y: number;
  dx: number;
  dy: number;
  radius: number;
  delay: number;
  flare: boolean;
};
type Cluster = {
  x: number;
  y: number;
  sparks: Spark[][];
  energy: number;
  from: number;
  target: number;
  start: number;
};

// Sample the actual glyphs once. The HTML underneath remains the text alternative.
function digits(font: string) {
  const mask = document.createElement("canvas");
  mask.width = 640;
  mask.height = 220;
  const pen = mask.getContext("2d", { willReadFrequently: true })!;
  pen.font = "660 218px " + font;
  function stamp(text: string, left: number, width: number) {
    const m = pen.measureText(text);
    const sx = width / (m.actualBoundingBoxRight + m.actualBoundingBoxLeft);
    const sy = 164 / (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent);
    pen.setTransform(
      sx,
      0,
      0,
      sy,
      left + m.actualBoundingBoxLeft * sx,
      191 - m.actualBoundingBoxDescent * sy,
    );
    pen.fillText(text, 0, 0);
  }
  stamp(String(hours), 16, 122);
  stamp(String(minutes).padStart(2, "0"), 216, 267);
  return pen.getImageData(0, 0, 640, 220).data;
}

function build(scene: Scene, compact: boolean, font: string) {
  let seed = 642;
  const random = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const clusters: Cluster[] = [];
  function cluster(x: number, y: number) {
    const result: Cluster = { x, y, energy: 0, target: 0, from: 0, start: 0, sparks: colors.map(() => []) };
    clusters.push(result);
    return result;
  }
  function point(c: Cluster, x: number, y: number, delay: number, distance: number, size: number, light = 0) {
    const a = random() * tau;
    const r = (0.2 + random()) * distance;
    const tone = Math.min(4, Math.floor(random() ** 1.8 * 4 + light));
    const flare = tone > 2 && random() < 0.006;
    c.sparks[tone].push({
      x,
      y,
      dx: Math.cos(a) * r + (scene === "time" ? 154 : 0),
      dy: scene === "time" ? 110 - y + 43 * Math.sin(x * 0.023) + Math.sin(a) * r * 0.46 : Math.sin(a) * r,
      delay,
      flare,
      radius: size * (0.45 + random() * 0.9) * (compact ? 1.29 : 1),
    });
  }
  if (scene === "time") {
    const alpha = digits(font);
    const c = cluster(0, 0);
    const step = compact ? 2.15 : 1.6;
    for (let j = 0; j < 220; j += step) {
      for (let i = 0; i < 500; i += step) {
        const x = i + random() * step,
          y = j + random() * step;
        const k = (Math.floor(y) * 640 + Math.floor(x)) * 4 + 3;
        if (y >= 220 || alpha[k] < 128) continue;
        const edge =
          alpha[k - 8] < 128 || alpha[k + 8] < 128 || alpha[k - 5120] < 128 || alpha[k + 5120] < 128;
        const haze = random() < 0.07 ? 35 * random() : 0;
        const glint = (Math.sin(x * 0.14 + y * 0.06) + 1) * 0.32;
        point(
          c,
          x + (random() - 0.5) * haze,
          y + (random() - 0.5) * haze,
          x / 950 + random() * 0.15,
          125,
          1.49,
          edge ? 1.28 : glint,
        );
      }
    }
  } else if (scene === "ring") {
    const c = cluster(200, 200);
    const count = compact ? 4900 : 8100;
    for (let i = 0; i < count; i++) {
      const t = random(),
        angle = t * sweep;
      const u = random() * 2 - 1;
      const haze = random() < 0.08 ? (random() - 0.5) * 50 : 0;
      const r = 153 + u * 17 + Math.sin(11 * angle + u * 3) * 1.2 + haze;
      point(
        c,
        200 + Math.sin(angle) * r,
        200 - Math.cos(angle) * r,
        t * 0.76,
        58,
        1.65,
        Math.abs(u) ** 5 + 0.38 * (1 + Math.sin(angle * 7 + u * 4)),
      );
    }
  } else {
    const team = scene === "team";
    const cols = team ? 12 : 10;
    const total = team ? SLIDER.max : 100;
    for (let i = 0; i < total; i++) {
      const x = team ? 30 + (i % cols) * 60 : 39 + (i % cols) * 38;
      const y = team ? 35 + Math.floor(i / cols) * 70 : 39 + Math.floor(i / cols) * 38;
      const c = cluster(x, y);
      const count = team ? 306 : 100;
      for (let j = 0; j < count; j++) {
        const a = random() * tau;
        const head = team && j < count * 0.32;
        const r = Math.sqrt(random()) * (head ? 10 : team ? 17 : 13);
        const px = x + r * Math.cos(a);
        const py =
          y +
          (head
            ? -14 + r * Math.sin(a)
            : team
              ? 16 - Math.abs(r * Math.sin(a)) * 1.12 + random() * 6
              : r * Math.sin(a));
        point(c, px, py, random() * 0.25, team ? 68 : 53, team ? 2.1 : 2.55, random() * 0.67);
      }
    }
  }
  return clusters;
}

function guide(ctx: CanvasRenderingContext2D, progress: number) {
  ctx.save();
  ctx.translate(200, 200);
  ctx.rotate(-Math.PI / 2);
  function arc(r: number, start: number, end: number, width: number, color: string) {
    ctx.beginPath();
    ctx.arc(0, 0, r, start, end);
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  }
  arc(153, 0, tau, 34, "#222428");
  for (let i = 0; i < 100; i++) {
    ctx.beginPath();
    ctx.moveTo(180, 0);
    ctx.lineTo(i % 5 ? 185 : 192, 0);
    ctx.strokeStyle = i < progress * EVENING.sharePct ? "#ff732d" : "#676a70";
    ctx.lineWidth = i % 5 ? 1.3 : 2;
    ctx.stroke();
    ctx.rotate(tau / 100);
  }
  const angle = sweep * progress;
  arc(153, 0, angle, 34, "#872109");
  arc(133, 0, angle, 1.2, "#ff701f");
  arc(174, 0, angle, 1, "#ff6a1a9c");
  ctx.restore();
}

function seat(ctx: CanvasRenderingContext2D, c: Cluster, team: boolean, needed: boolean) {
  const { x, y, energy } = c;
  ctx.beginPath();
  if (team) {
    ctx.arc(x, y - 14, 10, 0, tau);
    ctx.moveTo(x - 17, y + 16);
    ctx.ellipse(x, y + 16, 17, 19, 0, Math.PI, tau);
    ctx.lineTo(x + 17, y + 22);
    ctx.lineTo(x - 17, y + 22);
    ctx.closePath();
  } else {
    ctx.arc(x, y, 8 + energy * 5, 0, tau);
  }
  if (needed && energy === 0) {
    ctx.strokeStyle = "#ff8249";
    ctx.lineWidth = 1.8;
    ctx.stroke();
  } else {
    ctx.fillStyle = energy > 0.4 ? "#bb380e" : team ? "#35383e" : "#46494e";
    ctx.fill();
  }
}

export function createFigure(canvas: HTMLCanvasElement, scene: Scene, ctx: CanvasRenderingContext2D) {
  const [width, height] = sizes[scene];
  const compact = canvas.clientWidth < 325;
  const groups = build(scene, compact, getComputedStyle(canvas).fontFamily);
  const glow = createGlow();
  const team = scene === "team";
  const grid = team || scene === "contacts";
  let needed = 0;
  let entryScroll = 0;
  let advance = 0;
  let entering = false;
  function flare(x: number, y: number, r: number) {
    ctx.drawImage(glow, x - r, y - r, r * 2, r * 2);
  }
  function set(value: number, required: number, entry: boolean) {
    needed = required;
    if (entry) {
      entryScroll = scrollY;
      advance = 0;
      entering = true;
    }
    const now = performance.now();
    for (let i = 0; i < groups.length; i++) {
      const c = groups[i];
      const target = Number(i < value);
      if (entry) c.energy = 0;
      if (!entry && target === c.target) continue;
      c.from = c.energy;
      c.target = target;
      c.start = now + advance + (entry ? (i / groups.length) * 395 : 0);
    }
  }
  function draw(now: number, still: boolean, pointer: { x: number; y: number; power: number }) {
    let moving = false;
    // A swipe carries the particles forward. At a stop, time finishes the same transition.
    if (entering) {
      const travel = Math.abs(scrollY - entryScroll) / innerHeight;
      advance = Math.max(advance, Math.min(650, travel * 1250));
    }
    const ringProgress = (energy: number) => clamp(energy / 0.83);
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < groups.length; i++) {
      const c = groups[i];
      if (still) c.from = c.target;
      const t = still ? 1 : clamp((now + advance - c.start) / (grid ? 560 : 1260));
      c.energy = c.from + (c.target - c.from) * t;
      if (t < 1 && c.from !== c.target) moving = true;
      if (grid) seat(ctx, c, team, i < needed);
      if (scene === "ring") guide(ctx, ringProgress(c.energy));
      if (!c.energy) continue;
      for (let tone = 0; tone < colors.length; tone++) {
        ctx.fillStyle = colors[tone];
        for (const p of c.sparks[tone]) {
          const phase = clamp((c.energy - p.delay) / (scene === "ring" ? 0.24 : 1 - p.delay));
          if (!phase) continue;
          const d = (1 - phase) ** 2;
          let x = p.x + d * p.dx,
            y = p.y + d * p.dy;
          let r = p.radius * (1 - d);
          if (pointer.power) {
            const dx = x - pointer.x * width,
              dy = y - pointer.y * height;
            const force = Math.max(0, 1 - (dx * dx + dy * dy) / 3600) ** 2 * pointer.power;
            x += dx * force * 0.23;
            y += dy * force * 0.23;
            r *= 1 + force * 0.68;
          }
          ctx.fillRect(x - r / 2, y - r / 2, r, r);
          if (p.flare) flare(x, y, (grid ? 11 : 20) * (1 - d));
        }
      }
    }
    if (!moving) entering = false;
    const progress = ringProgress(groups[0].energy);
    if (scene === "ring") {
      const angle = sweep * progress;
      flare(200 + 153 * Math.sin(angle), 200 - 153 * Math.cos(angle), 44);
    }
    return { moving, progress };
  }
  return { set, draw };
}
