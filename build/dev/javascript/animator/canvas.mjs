// The canvas animation loop. The renderer is kept out of Lustre's virtual DOM:
// Gleam computes the full curve of every path once (whenever the code or
// `shape_slider` changes) and pushes it here via `setDrawing` or `setStyledDrawing`.
// A single requestAnimationFrame loop owns the clock and, each frame, reveals a
// growing prefix of the precomputed points straight to the 2D context.

let canvas = null;
let ctx = null;
// { paths: [{ pts: Float64Array [x0,y0,...], thickness, color, glow, filled, start, end }], endClock }
let drawing = { paths: [], endClock: Infinity };
let rate = 1; // a multiple of normal speed; negative plays the drawing backward
let clock = 0; // the drawing's time, in tenths of a second, in [0, endClock]
let playing = true;
let loop = false;
let showGrid = false;
let theme = "dark";
let lastTs = 0;
let running = false;
let framesWithoutCanvas = 0;
let scrubbing = false;
let boundScrubber = null;

const TENTHS_PER_SECOND = 10;
const MAX_FRAMES_WITHOUT_CANVAS = 600;

const THEMES = {
  dark: {
    bg: "#0a0a14",
    grid: "rgba(137, 221, 255, 0.08)",
    axis: "rgba(137, 221, 255, 0.24)",
    label: "rgba(184, 168, 136, 0.5)",
  },
  blueprint: {
    bg: "#0b1d3a",
    grid: "rgba(160, 210, 255, 0.14)",
    axis: "rgba(160, 210, 255, 0.36)",
    label: "rgba(180, 220, 255, 0.65)",
  },
  light: {
    bg: "#f6f3ec",
    grid: "rgba(35, 45, 75, 0.09)",
    axis: "rgba(35, 45, 75, 0.25)",
    label: "rgba(50, 60, 80, 0.6)",
  },
};

function currentTheme() {
  return THEMES[theme] || THEMES.dark;
}

function packPaths(pathList, styled) {
  const paths = [];
  for (const p of pathList) {
    const flat = [];
    for (const q of p.points) flat.push(q.x, q.y);
    paths.push({
      pts: new Float64Array(flat),
      thickness: p.thickness,
      color: p.color,
      glow: styled ? p.glow : 0,
      filled: styled ? p.filled : false,
      start: p.start,
      end: p.end,
    });
  }
  return paths;
}

function applyPaths(paths) {
  drawing = { paths, endClock: drawingEndClock(paths) };
  clock = clamp(clock, 0, drawing.endClock);
  if (!running) {
    running = true;
    lastTs = performance.now();
    requestAnimationFrame(frame);
  }
}

// Replace the drawing using basic RenderPath values.
export function setDrawing(pathList) {
  applyPaths(packPaths(pathList, false));
}

// Replace the drawing using extended CanvasPath values (with glow & fill).
export function setStyledDrawing(pathList) {
  applyPaths(packPaths(pathList, true));
}

function drawingEndClock(paths) {
  let end = Infinity;
  for (const p of paths) {
    const finish = Math.max(p.start, p.end);
    end = end === Infinity ? finish : Math.max(end, finish);
  }
  return end;
}

export function setSpeed(r) {
  rate = r;
}

export function resetClock() {
  clock = 0;
}

export function setPlaying(isPlaying) {
  playing = Boolean(isPlaying);
}

export function setLoop(isLoop) {
  loop = Boolean(isLoop);
}

export function setGrid(isVisible) {
  showGrid = Boolean(isVisible);
}

export function setTheme(nextTheme) {
  if (THEMES[nextTheme]) {
    theme = nextTheme;
  }
}

export function seekClock(t) {
  const maxEnd = Number.isFinite(drawing.endClock) ? drawing.endClock : 0;
  clock = clamp(t, 0, maxEnd);
}

function frame(ts) {
  const dt = Math.min((ts - lastTs) / 1000, 0.1);
  lastTs = ts;
  if (playing) {
    clock += dt * rate * TENTHS_PER_SECOND;
    if (loop && Number.isFinite(drawing.endClock) && drawing.endClock > 0) {
      if (rate > 0 && clock >= drawing.endClock) {
        clock = 0;
      } else if (rate < 0 && clock <= 0) {
        clock = drawing.endClock;
      }
    }
    clock = clamp(clock, 0, drawing.endClock);
  }
  render();
  syncTimelineDom();
  requestAnimationFrame(frame);
}

function syncTimelineDom() {
  const scrubber = document.getElementById("timeline-scrubber");
  const readout = document.getElementById("timeline-readout");
  const endVal = Number.isFinite(drawing.endClock) ? drawing.endClock : 0;
  if (scrubber) {
    if (scrubber !== boundScrubber) {
      boundScrubber = scrubber;
      scrubber.addEventListener("pointerdown", () => {
        scrubbing = true;
      });
      window.addEventListener("pointerup", () => {
        scrubbing = false;
      });
    }
    scrubber.max = String(endVal);
    if (!scrubbing && document.activeElement !== scrubber) {
      scrubber.value = String(clock);
    }
  }
  if (readout) {
    readout.textContent = `${(clock / 10).toFixed(1)}s / ${(endVal / 10).toFixed(1)}s`;
  }
}

function ensureSize() {
  const dpr = window.devicePixelRatio || 1;
  const w = Math.round(canvas.clientWidth * dpr);
  const h = Math.round(canvas.clientHeight * dpr);
  if (w > 0 && h > 0 && (canvas.width !== w || canvas.height !== h)) {
    canvas.width = w;
    canvas.height = h;
  }
}

function findCanvas() {
  const el = document.getElementById("animation-canvas");
  if (!el) {
    framesWithoutCanvas += 1;
    if (framesWithoutCanvas === MAX_FRAMES_WITHOUT_CANVAS) {
      console.error('The page has no <canvas id="animation-canvas"> element to draw on.');
    }
    return false;
  }
  if (el !== canvas) {
    canvas = el;
    ctx = canvas.getContext("2d");
  }
  return true;
}

function drawGridOverlay(t) {
  ctx.save();
  ctx.lineWidth = 1;
  for (let v = -400; v <= 400; v += 100) {
    ctx.strokeStyle = v === 0 ? t.axis : t.grid;
    ctx.beginPath();
    ctx.moveTo(v, -500);
    ctx.lineTo(v, 500);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-500, v);
    ctx.lineTo(500, v);
    ctx.stroke();
  }
  ctx.fillStyle = t.label;
  ctx.font = "16px ui-monospace, Menlo, monospace";
  ctx.textBaseline = "top";
  for (let v = -400; v <= 400; v += 200) {
    if (v !== 0) {
      ctx.fillText(String(v), v + 4, 4);
      ctx.fillText(String(v), 4, v + 4);
    }
  }
  ctx.fillText("(0,0)", 4, 4);
  ctx.restore();
}

function render() {
  if (!findCanvas()) return;
  ensureSize();
  const w = canvas.width;
  const h = canvas.height;
  const t = currentTheme();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = t.bg;
  ctx.fillRect(0, 0, w, h);

  ctx.setTransform(w / 1000, 0, 0, h / 1000, w / 2, h / 2);
  if (showGrid) {
    drawGridOverlay(t);
  }
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const scale = w / 1000;
  for (const p of drawing.paths) {
    const u = penU(p);
    if (clock >= p.start) {
      drawUpToU(p, u, scale);
    }
  }
}

function penU(p) {
  const duration = p.end - p.start;
  if (duration <= 0) return clock >= p.start ? 1 : 0;
  const u = (clock - p.start) / duration;
  return u < 0 ? 0 : u > 1 ? 1 : u;
}

function clamp(x, lo, hi) {
  return x < lo ? lo : x > hi ? hi : x;
}

function buildPartialPoints(p, u) {
  const pts = p.pts;
  const count = pts.length / 2;
  if (count < 2) return [];
  const segs = count - 1;
  const f = u * segs;
  const k = Math.min(segs, Math.floor(f));
  const out = [];
  for (let i = 0; i <= k; i++) {
    out.push([pts[2 * i], pts[2 * i + 1]]);
  }
  const frac = f - k;
  if (k < segs && frac > 0) {
    const ax = pts[2 * k];
    const ay = pts[2 * k + 1];
    const bx = pts[2 * k + 2];
    const by = pts[2 * k + 3];
    out.push([ax + (bx - ax) * frac, ay + (by - ay) * frac]);
  }
  return out;
}

function drawUpToU(p, u, scale) {
  const pts = p.pts;
  const count = pts.length / 2;
  if (count < 2) return;
  const segs = count - 1;
  const f = u * segs;
  const k = Math.min(segs, Math.floor(f));

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  for (let i = 1; i <= k; i++) ctx.lineTo(pts[2 * i], pts[2 * i + 1]);
  const frac = f - k;
  if (k < segs && frac > 0) {
    const ax = pts[2 * k];
    const ay = pts[2 * k + 1];
    const bx = pts[2 * k + 2];
    const by = pts[2 * k + 3];
    ctx.lineTo(ax + (bx - ax) * frac, ay + (by - ay) * frac);
  }
  if (p.glow > 0) {
    ctx.shadowColor = p.color;
    ctx.shadowBlur = p.glow * scale;
  }
  if (p.filled) {
    ctx.fillStyle = p.color;
    ctx.globalAlpha = 0.28 * u;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.lineWidth = p.thickness;
  ctx.strokeStyle = p.color;
  ctx.stroke();
  ctx.restore();
}

function safeFileBase(name) {
  const cleaned = String(name || "animator")
    .trim()
    .replace(/[^a-zA-Z0-9_-]+/g, "_");
  return cleaned || "animator";
}

function triggerDownload(url, filename) {
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export function exportPng(filename) {
  if (!findCanvas()) return;
  render();
  const dataUrl = canvas.toDataURL("image/png");
  triggerDownload(dataUrl, `${safeFileBase(filename)}.png`);
}

export function exportSvg(filename) {
  const t = currentTheme();
  const defs = [];
  const elements = [];
  let filterIdx = 0;

  for (const p of drawing.paths) {
    if (clock < p.start) continue;
    const u = penU(p);
    const pts = buildPartialPoints(p, u);
    if (pts.length < 2) continue;

    const pointsAttr = pts
      .map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`)
      .join(" ");

    let filterAttr = "";
    if (p.glow > 0) {
      const id = `glow-${filterIdx++}`;
      const stdDev = (p.glow / 2).toFixed(2);
      defs.push(
        `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${stdDev}" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`,
      );
      filterAttr = ` filter="url(#${id})"`;
    }

    const fillAttr = p.filled
      ? `fill="${p.color}" fill-opacity="${(0.28 * u).toFixed(3)}"`
      : `fill="none"`;

    elements.push(
      `<polyline points="${pointsAttr}" ${fillAttr} stroke="${p.color}" stroke-width="${p.thickness}" stroke-linecap="round" stroke-linejoin="round"${filterAttr}/>`,
    );
  }

  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-500 -500 1000 1000" width="1000" height="1000">`,
    `<defs>${defs.join("")}</defs>`,
    `<rect x="-500" y="-500" width="1000" height="1000" fill="${t.bg}"/>`,
    ...elements,
    `</svg>`,
  ].join("\n");

  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  triggerDownload(url, `${safeFileBase(filename)}.svg`);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
