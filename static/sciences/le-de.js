(() => {
'use strict';
// Layout, pip placement and dimensions copied from the film's die model.
const FACE_DEFS = [
  { num: 1, n: [1, 0, 0], u: [0, 0, -1], v: [0, 1, 0] },
  { num: 6, n: [-1, 0, 0], u: [0, 0, 1], v: [0, 1, 0] },
  { num: 2, n: [0, 1, 0], u: [1, 0, 0], v: [0, 0, -1] },
  { num: 5, n: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1] },
  { num: 3, n: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] },
  { num: 4, n: [0, 0, -1], u: [-1, 0, 0], v: [0, 1, 0] },
];
const PIPS = {
  1: [[0, 0]],
  2: [[-1, 1], [1, -1]],
  3: [[-1, 1], [0, 0], [1, -1]],
  4: [[-1, 1], [1, 1], [-1, -1], [1, -1]],
  5: [[-1, 1], [1, 1], [-1, -1], [1, -1], [0, 0]],
  6: [[-1, 1], [-1, 0], [-1, -1], [1, 1], [1, 0], [1, -1]],
};

const SIZE = 1.72, H2 = SIZE / 2;
const SPACING = 0.238 * H2;
const PIP_R = 0.082 * H2;
const PAIRS = [[1, 6], [2, 5], [3, 4]];
const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0);
const onFace = (face, x, y, inset = 0) => face.n.map((n, i) => (H2 + inset) * n + x * face.u[i] + y * face.v[i]);
const range = (x, min, max) => Math.min(max, Math.max(min, x));
const byId = id => document.getElementById(id);
const L = (fr, en) => window.LABO ? LABO.L(fr, en) : fr;
const c = byId('die'), twin = byId('die-mirror'), stage = byId('dice-stage');
const flip = byId('dice-flip'), cornerBtn = byId('dice-corner'), pairBtn = byId('dice-pair');
const toggle = byId('dice-mirror');
const ctx = c.getContext('2d'), reflectedCtx = twin.getContext('2d');
if (!ctx || !reflectedCtx) return;
let yaw = Math.PI / 4, pitch = Math.atan(1 / Math.sqrt(2));
let corner = 0, pair = -1, seen = 0, side = 0, mirror = false, drag;

function polygon(points, fill, stroke) {
  ctx.beginPath();
  points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.3; ctx.stroke(); }
}
function paint() {
  const box = c.getBoundingClientRect(), w = box.width, h = box.height;
  if (!w || !h) return;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const pxW = Math.round(w * dpr), pxH = Math.round(h * dpr);
  if (c.width !== pxW || c.height !== pxH) { c.width = pxW; c.height = pxH; }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
  const sx = Math.sin(yaw), cx = Math.cos(yaw), sy = Math.sin(pitch), cy = Math.cos(pitch);
  const right = [cx, 0, -sx], up = [-sx * sy, cy, -cx * sy], view = [sx * cy, sy, cx * cy];
  const scale = Math.min(w, h) * 0.303;
  const project = v => [w / 2 + scale * dot(v, right), h * 0.5 - scale * dot(v, up)];
  const shades = ['#e1c9a6', '#fff7e5', '#f0e6d2'];
  const mask = pair < 0 ? [] : PAIRS[pair];
  for (const f of FACE_DEFS) {
    if (dot(f.n, view) <= 0.0001) continue;
    const lit = mask.includes(f.num);
    const pts = [[-H2,-H2],[H2,-H2],[H2,H2],[-H2,H2]].map(([x,y]) => project(onFace(f,x,y)));
    polygon(pts, lit ? '#eab868' : shades[f.n.findIndex(n => n !== 0)], '#827259');
    for (const [col, row] of PIPS[f.num]) {
      const pip = Array.from({length: 24}, (_, i) => {
        const a = i * Math.PI / 12;
        return project(onFace(f, col * SPACING + PIP_R * Math.cos(a), row * SPACING + PIP_R * Math.sin(a), 0.0032));
      });
      polygon(pip, '#14161a');
    }
  }
  if (corner) {
    const coords = [corner * H2, corner * H2, corner * H2];
    if (view.some((v) => corner * v > 0.0001)) {
      const [x,y] = project(coords);
      ctx.beginPath();ctx.arc(x,y,6,0,Math.PI * 2);
      ctx.fillStyle='#202733';ctx.fill();ctx.strokeStyle='#ffce80';ctx.lineWidth=3;ctx.stroke();
    }
  }
  // Reflect the same drawing around the vertical mirror line. Never rotate the copy independently.
  if (mirror) {
    if (twin.width !== pxW || twin.height !== pxH) { twin.width = pxW; twin.height = pxH; }
    reflectedCtx.setTransform(-1, 0, 0, 1, pxW, 0);
    reflectedCtx.clearRect(0, 0, pxW, pxH);
    reflectedCtx.drawImage(c, 0, 0);
  }
}
function setFace(n) {
  const axis = FACE_DEFS.find(f => f.num === n).n;
  const v = axis.map((x, i) => x || [0.32, 0.22, 0.36][i]);
  yaw = Math.atan2(v[0], v[2]); pitch = Math.atan2(v[1], Math.hypot(v[0], v[2]));
}
function update() {
  [...byId('dice-pairs').children].forEach((li, i) => {
    li.classList.toggle('is-active', i === pair);
    if (i === pair) li.setAttribute('aria-current', 'true'); else li.removeAttribute('aria-current');
  });
  byId('dice-total').value = seen * 7;
  pairBtn.textContent = pair < 0 ? L('Voir la première paire','Show the first pair') : L('Paire suivante','Next pair');
  flip.hidden = pair < 0;
  if (pair >= 0) {
    const face = PAIRS[pair][1 - side];
    flip.textContent = L(`Retourner : face ${face}`, `Flip to face ${face}`);
  }
  cornerBtn.textContent = corner === 1 ? L('Marquer le sommet 4–5–6','Mark the 4–5–6 corner') : L('Marquer le sommet 1–2–3','Mark the 1–2–3 corner');
  byId('dice-corner-note').textContent = corner === 1 ? L('Sommet 1–2–3 marqué.','Corner 1–2–3 marked.') : corner === -1 ? L('Sommet opposé 4–5–6 marqué.','Opposite corner 4–5–6 marked.') : '';
  toggle.setAttribute('aria-pressed', String(mirror));
  twin.parentElement.hidden = !mirror;
  byId('dice-line').hidden = byId('dice-mirror-note').hidden = !mirror;
  stage.classList.toggle('is-mirror', mirror);
  paint();
}
pairBtn.addEventListener('click', () => {
  pair = (pair + 1) % PAIRS.length; seen = Math.max(seen, pair + 1); side = 0; corner = 0;
  setFace(PAIRS[pair][side]); update();
});
flip.addEventListener('click', () => { side = 1 - side; setFace(PAIRS[pair][side]); update(); });
cornerBtn.addEventListener('click', () => {
  corner = corner === 1 ? -1 : 1; pair = -1;
  yaw = corner === 1 ? Math.PI / 4 : -3 * Math.PI / 4;
  pitch = corner * Math.atan(1 / Math.sqrt(2)); update();
});
toggle.addEventListener('click', () => { mirror = !mirror; update(); });
byId('dice-reset').addEventListener('click', () => {
  pair = -1; seen = 0; corner = 0; mirror = false;
  yaw = Math.PI / 4; pitch = Math.atan(1 / Math.sqrt(2)); update();
});
c.addEventListener('pointerdown', e => {
  if (!e.isPrimary || e.button !== 0) return;
  drag = {id: e.pointerId, x: e.clientX, y: e.clientY}; c.setPointerCapture(e.pointerId);
});
c.addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.id) return;
  yaw -= (e.clientX - drag.x) * 0.012;
  pitch = range(pitch + (e.clientY - drag.y) * 0.012, -1.55, 1.55);
  drag.x = e.clientX; drag.y = e.clientY; paint();
});
['pointerup','pointercancel','lostpointercapture'].forEach(type => c.addEventListener(type, () => { drag = null; }));
c.addEventListener('keydown', e => {
  const moves = {ArrowLeft: [0.2,0], ArrowRight: [-0.2,0], ArrowUp: [0,-0.2], ArrowDown: [0,0.2]};
  if (!moves[e.key]) return;
  e.preventDefault(); yaw += moves[e.key][0]; pitch = range(pitch + moves[e.key][1], -1.55, 1.55); paint();
});
new ResizeObserver(paint).observe(c);
update();
})();
