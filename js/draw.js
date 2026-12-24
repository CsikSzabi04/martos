/* Minden rajzolás itt van. Képcsere: assets/fej.png (hős), assets/bora.png, assets/audi.png (autók), assets/boss1.png, boss2.png, boss3.png (bossfejek, ha vannak). */
const cv = document.getElementById('c'), g = cv.getContext('2d');
if (!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) { // régebbi iPadek (iOS 15)
  r = Math.min(r, w / 2, h / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath();
};
const IMG = {};
for (const n of ['fej', 'bora', 'audi', 'traktor', 'boss1', 'boss2', 'boss3', 'boss4']) { const i = new Image(); i.onload = () => IMG[n] = i; i.src = `assets/${n}.png`; }

const THEMES = {
  falu: { sky: ['#7b7bea', '#a9b4ff'], top: '#5fae3a', body: '#9b6b3d', dot: '#83562d', far: '#6f9a63', items: ['haz', 'templom', 'haz', 'gemes'] },
  balaton: { sky: ['#58b7f0', '#c4ecff'], top: '#f2dc9a', body: '#dcbc70', dot: '#c6a256', far: '#3f93b8', items: ['vitorla', 'napernyo', 'vitorla', 'bodega'], water: 1 },
  iskola: { sky: ['#8a93e8', '#c9cffb'], top: '#8b95a3', body: '#6b7482', dot: '#5a626e', far: '#7f8bb8', items: ['suli', 'fa', 'panel', 'fa'] },
  ut: { sky: ['#8fa3d9', '#dfe3f2'], top: '#4a4d55', body: '#34363c', dot: '#55585f', far: '#8a9a5b', items: ['tabla', 'fa', 'kut', 'fa'] },
  metro: { sky: ['#2b2f45', '#41465f'], top: '#a7a9b0', body: '#6c6e78', dot: '#5a5c66', far: '#353a52', items: ['metro', 'oszlop', 'oszlop', 'oszlop'], dark: 1 },
  padlas: { sky: ['#3b2a22', '#5b4030'], top: '#b98a55', body: '#83582f', dot: '#6c4522', far: '#4a3327', items: ['gerenda', 'lada', 'gerenda', 'halo'], dark: 1 },
  varos: { sky: ['#5a4a9c', '#f0a383'], top: '#a39a90', body: '#7d746b', dot: '#6a625a', far: '#6b4f86', items: ['parlament', 'panel', 'hid', 'panel'] },
  feszt: { sky: ['#1d1b4a', '#6b2f7a'], top: '#4f9a4a', body: '#5b4632', dot: '#483624', far: '#33265e', items: ['sator', 'korhinta', 'sator', 'fa'], dark: 1 },
  konyha: { sky: ['#f0dfc0', '#e3c99c'], top: '#c94f45', body: '#eee6da', dot: '#d8cdbd', far: '#d8b98a', items: ['huto', 'szekreny', 'tuzhely', 'szekreny'], indoor: 1 },
  gyar: { sky: ['#252a52', '#b65a4a'], top: '#8d8f98', body: '#5a5d68', dot: '#4a4d57', far: '#383a5e', items: ['tartaly', 'kemeny', 'tartaly', 'kocsma'], dark: 1 },
};
const R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const RR = (c, x, y, w, h, r) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const O = (c, x, y, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const P = (c, ...a) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < a.length; i += 2) g.lineTo(a[i], a[i + 1]); g.closePath(); g.fill(); };
const LN = (c, w, ...a) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let i = 0; i < a.length; i += 2) g.lineTo(a[i], a[i + 1]); g.stroke(); };
const T = (s, x, y, c = '#fff', px = 16, al = 'center', o) => {
  g.font = `700 ${px}px "Trebuchet MS","Segoe UI",sans-serif`; g.textAlign = al; g.textBaseline = 'middle';
  if (o) { g.lineWidth = Math.max(3, px / 5); g.strokeStyle = o; g.lineJoin = 'round'; g.strokeText(s, x, y); }
  g.fillStyle = c; g.fillText(s, x, y);
};

/* ---------- háttér ---------- */
const ITEM = {
  haz(x, y) { R('#f3ead2', x, y - 70, 100, 70); P('#b5482f', x - 10, y - 70, x + 50, y - 115, x + 110, y - 70); R('#5b7fa6', x + 14, y - 50, 22, 22); R('#6b4423', x + 60, y - 46, 24, 46); },
  templom(x, y) { R('#f6f0dd', x + 30, y - 90, 90, 90); R('#f6f0dd', x, y - 140, 38, 140); P('#7a3b2e', x - 4, y - 140, x + 19, y - 205, x + 42, y - 140); LN('#e8c040', 3, x + 19, y - 222, x + 19, y - 203); LN('#e8c040', 3, x + 12, y - 216, x + 26, y - 216); P('#b5482f', x + 30, y - 90, x + 75, y - 120, x + 126, y - 90); },
  gemes(x, y) { LN('#6b4423', 8, x + 40, y, x + 40, y - 100); LN('#7b5430', 5, x - 40, y - 60, x + 120, y - 140); LN('#333', 2, x + 118, y - 140, x + 118, y - 40); R('#8d8d8d', x + 100, y - 28, 38, 28); },
  vitorla(x, y) { P('#fff', x + 30, y - 130, x + 30, y - 45, x + 80, y - 45); P('#e8493f', x + 24, y - 110, x + 24, y - 45, x - 6, y - 45); P('#7a4a28', x - 10, y - 38, x + 90, y - 38, x + 70, y - 18, x + 8, y - 18); },
  napernyo(x, y) { LN('#eee', 4, x + 40, y, x + 40, y - 85); for (let i = 0; i < 6; i++) P(i % 2 ? '#fff' : '#e23e57', x + 40, y - 112, x - 10 + i * 17, y - 74, x + 7 + i * 17, y - 74); },
  bodega(x, y) { R('#e9d3a2', x, y - 70, 110, 70); R('#333', x + 12, y - 52, 86, 26); for (let i = 0; i < 6; i++) R(i % 2 ? '#fff' : '#3572c6', x - 5 + i * 20, y - 84, 20, 18); T('HEKK', x + 55, y - 38, '#ffd23f', 18); },
  suli(x, y) { R('#e5c98d', x, y - 130, 210, 130); R('#a5422e', x - 8, y - 142, 226, 14); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) R('#5b7fa6', x + 16 + i * 50, y - 116 + j * 48, 28, 30); R('#fff', x + 52, y - 164, 106, 22); T('ISKOLA', x + 105, y - 152, '#333', 16); },
  fa(x, y) { R('#6b4a2c', x + 32, y - 50, 14, 50); O('#4c8a46', x + 39, y - 78, 38); O('#5b9c52', x + 22, y - 62, 24); },
  panel(x, y) { R('#b9b4ac', x, y - 230, 130, 230); for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) R((i * 3 + j * 5) % 4 ? '#6d7d92' : '#ffe08a', x + 11 + i * 30, y - 218 + j * 31, 18, 18); },
  tabla(x, y) { LN('#888', 6, x + 20, y, x + 20, y - 130); LN('#888', 6, x + 120, y, x + 120, y - 130); RR('#1d6b3f', x - 5, y - 175, 150, 70, 6); T('Záhony 214', x + 70, y - 152, '#fff', 16); T('Kátyú 0–214', x + 70, y - 126, '#fff', 16); },
  kut(x, y) { R('#eee', x, y - 110, 140, 14); LN('#ccc', 8, x + 16, y, x + 16, y - 100); LN('#ccc', 8, x + 124, y, x + 124, y - 100); R('#d33', x + 55, y - 50, 30, 50); T('679 Ft', x + 70, y - 103, '#c22', 13); },
  metro(x, y) { RR('#3a6ea5', x, y - 110, 260, 96, 10); for (let i = 0; i < 4; i++) RR('#cfe6ff', x + 18 + i * 60, y - 94, 42, 36, 4); R('#e9e9e9', x, y - 46, 260, 8); T('NEM SZÁLLÍT UTASOKAT', x + 130, y - 28, '#ffd23f', 14); },
  oszlop(x, y) { R('#4b5170', x, 60, 34, y - 60); R('#5d6486', x, 60, 8, y - 60); RR('#2456a8', x + 56, y - 190, 84, 34, 4); T('M3 ✕', x + 98, y - 173, '#fff', 18); },
  gerenda(x) { P('#2e2019', x, 0, x + 30, 0, x + 190, 432, x + 160, 432); },
  lada(x, y) { R('#7a5230', x, y - 60, 90, 60); LN('#523419', 4, x, y - 60, x + 90, y); LN('#523419', 4, x + 90, y - 60, x, y); T('1987', x + 45, y - 72, '#cba', 14); },
  halo(x) { g.strokeStyle = '#fff4'; g.lineWidth = 1.5; for (let r = 25; r < 120; r += 22) { g.beginPath(); g.arc(x, 0, r, 0, 3.2); g.stroke(); } for (let a = 0; a < 3.2; a += .5) LN('#fff4', 1.5, x, 0, x + Math.cos(a) * 118, Math.sin(a) * 118); },
  parlament(x, y) { const c = '#e9d9c2'; R(c, x, y - 80, 300, 80); for (let i = 0; i < 13; i++) P(c, x + i * 24, y - 80, x + 6 + i * 24, y - 112, x + 12 + i * 24, y - 80); R(c, x + 118, y - 120, 64, 50); g.fillStyle = '#a4473a'; g.beginPath(); g.ellipse(x + 150, y - 120, 34, 46, 0, Math.PI, 0); g.fill(); LN('#a4473a', 4, x + 150, y - 160, x + 150, y - 200); for (let i = 0; i < 14; i++) R('#8a7a78', x + 8 + i * 21, y - 56, 8, 30); },
  hid(x, y) { R('#8d8479', x + 40, y - 150, 34, 150); R('#8d8479', x + 226, y - 150, 34, 150); g.strokeStyle = '#4d4a52'; g.lineWidth = 5; g.beginPath(); g.moveTo(x - 40, y - 50); g.quadraticCurveTo(x + 20, y - 70, x + 57, y - 148); g.quadraticCurveTo(x + 150, y - 10, x + 243, y - 148); g.quadraticCurveTo(x + 280, y - 70, x + 340, y - 50); g.stroke(); R('#5d5a62', x - 40, y - 48, 380, 10); },
  sator(x, y) { for (let i = 0; i < 6; i++) P(i % 2 ? '#fff' : '#2f9e54', x + 75, y - 150, x + i * 25, y - 80, x + 25 + i * 25, y - 80); R('#e8e0d0', x + 6, y - 80, 138, 80); R('#5b3b24', x + 6, y - 34, 138, 10); T('SÖR SÖR SÖR', x + 75, y - 56, '#a02', 17); },
  korhinta(x, y) { LN('#99a', 8, x + 80, y, x + 80, y - 120); g.strokeStyle = '#ffd23f'; g.lineWidth = 5; g.beginPath(); g.arc(x + 80, y - 130, 72, 0, 7); g.stroke(); for (let i = 0; i < 8; i++) { const a = i * .785 + Date.now() / 3000; O(['#e23e57', '#3fc1c9', '#ffd23f', '#7bd389'][i % 4], x + 80 + Math.cos(a) * 72, y - 130 + Math.sin(a) * 72, 11); } },
  huto(x, y) { RR('#f7f7f7', x, y - 200, 96, 200, 8); R('#bbb', x, y - 130, 96, 4); R('#999', x + 78, y - 110, 6, 40); R('#ffef8a', x + 18, y - 104, 44, 40); T('ÜRES', x + 40, y - 84, '#a33', 14); },
  szekreny(x, y) { R('#a8703f', x, y - 90, 170, 90); R('#7d4f28', x - 6, y - 98, 182, 10); R('#a8703f', x, y - 260, 170, 80); for (const q of [0, 85]) { g.strokeStyle = '#7d4f28'; g.lineWidth = 3; g.strokeRect(x + 8 + q, y - 82, 70, 72); g.strokeRect(x + 8 + q, y - 252, 70, 64); } },
  tuzhely(x, y) { R('#ddd', x, y - 94, 110, 94); R('#333', x + 12, y - 62, 86, 46); for (let i = 0; i < 4; i++) O('#555', x + 20 + i * 23, y - 78, 6); RR('#b8322a', x + 22, y - 134, 64, 38, 6); T('pörkölt?', x + 54, y - 114, '#fff', 13); },
  tartaly(x, y) { RR('#9aa0b5', x, y - 210, 110, 210, 30); RR('#b9bfd2', x + 14, y - 196, 18, 180, 9); T('SÖR', x + 62, y - 120, '#33406b', 26); },
  kemeny(x, y) { P('#8a4b3d', x + 10, y, x + 24, y - 260, x + 60, y - 260, x + 76, y); R('#eee', x + 21, y - 232, 42, 12); for (let i = 0; i < 4; i++) { const q = (Date.now() / 40 + i * 30) % 120; O(`rgba(220,220,230,${.4 - q / 320})`, x + 42 + q * .4, y - 265 - q, 14 + q * .2); } },
  kocsma(x, y) { R('#d9b27a', x, y - 100, 150, 100); P('#6e3427', x - 12, y - 100, x + 75, y - 150, x + 162, y - 100); R('#ffe08a', x + 16, y - 72, 36, 32); R('#5b3318', x + 96, y - 64, 32, 64); T('KOCSMA', x + 75, y - 88, '#5b1a10', 18); },
};
function drawBg(th, cam) {
  const gr = g.createLinearGradient(0, 0, 0, VH); gr.addColorStop(0, th.sky[0]); gr.addColorStop(1, th.sky[1]);
  g.fillStyle = gr; g.fillRect(0, 0, VW, VH);
  if (!th.dark && !th.indoor) for (let i = 0; i < 6; i++) {
    const x = ((i * 233 - cam * .15) % 1300 + 1300) % 1300 - 130, y = 50 + i * 47 % 130;
    g.fillStyle = '#ffffffd8'; g.beginPath(); g.arc(x, y, 18, 0, 7); g.arc(x + 24, y - 10, 23, 0, 7); g.arc(x + 52, y, 18, 0, 7); g.rect(x, y, 52, 18); g.fill();
  }
  if (th.indoor) for (let x = -(cam * .3 % 48); x < VW; x += 48) R('#ffffff30', x, 0, 3, VH);
  else {
    g.fillStyle = th.far; g.beginPath(); g.moveTo(0, VH);
    for (let x = 0; x <= VW; x += 16) { const q = x + cam * .2; g.lineTo(x, th.water ? 330 + Math.sin(q / 210) * 12 : 365 - Math.sin(q / 170) * 38 - Math.sin(q / 71) * 14); }
    g.lineTo(VW, VH); g.fill();
    if (th.water) { R('#4fb0d6', 0, 372, VW, 170); for (let i = 0; i < 12; i++) R('#ffffff60', ((i * 97 - cam * .3) % 1000 + 1000) % 1000 - 20, 390 + i * 23 % 60, 34, 3); }
  }
  const sp = 390, off = cam * .45;
  g.globalAlpha = .82;
  for (let i = Math.floor(off / sp) - 1; i * sp - off < VW + 60; i++) ITEM[th.items[((i % 4) + 4) % 4]](i * sp - off + 40, 432);
  g.globalAlpha = 1;
}

/* ---------- csempék ---------- */
function drawTile(ch, x, y, th, top, c, r) {
  const s = TS;
  if (ch === '#' || ch === 'F' || ch === 'G') {
    R(th.body, x, y, s + .5, s + .5);
    if (ch === 'F') { LN(th.dot, 2, x + 8, y + 10, x + 16, y + 20, x + 12, y + 32); }
    R(th.dot, x + (c * 7 + r * 13) % 24, y + 16 + (c * 5) % 10, 8, 5);
    if (top) { R(th.top, x, y, s + .5, 11); R('#ffffff38', x, y, s + .5, 3); R('#00000030', x, y + 11, s + .5, 2); if (ch === 'G') R('#00000014', x, y, s, 11); }
    return;
  }
  if (ch === 'o') { O('#c79a1c', x + 18, y + 18, 11); O('#ffd95a', x + 18, y + 17, 9); T('20', x + 18, y + 18, '#8a6100', 11); return; }
  if (ch === '^') { for (let i = 0; i < 3; i++) { P('#4a4f5c', x + i * 12, y + s, x + 6 + i * 12, y + 8, x + 12 + i * 12, y + s); P('#c9cfdb', x + 3 + i * 12, y + s, x + 6 + i * 12, y + 8, x + 7 + i * 12, y + s); } return; }
  if (ch === 'T') return;
  if (ch === 'B') { R('#7d2f1e', x, y, s, s); R('#c2573a', x + 1, y + 2, 21, 14); R('#c2573a', x + 24, y + 2, 11, 14); R('#c2573a', x + 1, y + 19, 9, 14); R('#c2573a', x + 12, y + 19, 23, 14); return; }
  if (ch === 'X') { R('#5c5a50', x, y, s, s); R('#a19d8c', x + 2, y + 2, s - 5, s - 5); R('#827e70', x + 6, y + 6, s - 12, s - 12); return; }
  if (ch === 'U') { R('#5a4630', x, y, s, s); R('#8b7355', x + 2, y + 2, s - 4, s - 4); return; }
  if ('?RPEb'.includes(ch)) {
    R('#6d4a00', x, y, s, s); R('#f5b921', x + 2, y + 2, s - 4, s - 4); R('#ffe07a', x + 2, y + 2, s - 4, 4);
    for (const [a, b] of [[5, 7], [28, 7], [5, 28], [28, 28]]) R('#8a5f00', x + a, y + b, 3, 3);
    T('?', x + 18, y + 20, '#6d3c00', 25);
  }
}
function drawTiles(W, th, front) {
  const c0 = Math.floor(W.cam / TS), c1 = c0 + Math.ceil(VW / TS) + 1;
  if (!front) {
    const gr = g.createLinearGradient(0, 12 * TS, 0, VH); gr.addColorStop(0, '#0a0a1455'); gr.addColorStop(1, '#0a0a14f5'); g.fillStyle = gr;
    for (let c = Math.max(0, c0); c <= Math.min(W.w - 1, c1); c++) if (W.grid[c][14] === '.') g.fillRect(c * TS, 12 * TS, TS, VH - 12 * TS);
  }
  for (let c = Math.max(0, c0); c <= Math.min(W.w - 1, c1); c++) for (let r = 0; r < ROWS; r++) {
    const ch = W.grid[c][r];
    if (ch === '.' || ch === '~' || ch === 'H' || (ch === 'G') !== front) continue;
    drawTile(ch, c * TS, r * TS, th, r === 0 || !'#FG'.includes(W.grid[c][r - 1]), c, r);
    if (ch === 'T' && W.grid[c][r - 1] !== 'T' && (c === 0 || W.grid[c - 1][r] !== 'T')) {
      let h = 1; while (r + h < ROWS && W.grid[c][r + h] === 'T') h++;
      const x = c * TS, y = r * TS; R('#1d5a33', x + 3, y + 12, 66, h * TS - 12); R('#2f8a4f', x + 7, y + 12, 40, h * TS - 12); R('#5cb87b', x + 12, y + 12, 7, h * TS - 12);
      RR('#1d5a33', x - 2, y, 76, 16, 5); RR('#37a05d', x, y + 2, 72, 10, 4); T('KUKA', x + 36, y + 32, '#fff', 14);
    }
  }
}
function drawBeer(W, t) {
  const c0 = Math.max(0, Math.floor(W.cam / TS) - 20), c1 = Math.min(W.w, c0 + 66);
  for (let c = c0; c < c1; c++) {
    if (W.grid[c][13] !== '~') continue;
    let n = 1; while (c + n < W.w && W.grid[c + n][13] === '~') n++;
    const x = c * TS, w = n * TS, y = 13 * TS;
    const gr = g.createLinearGradient(0, y, 0, VH); gr.addColorStop(0, '#ffc72e'); gr.addColorStop(1, '#d98a06');
    g.fillStyle = gr; g.fillRect(x, y + 4, w, 80);
    for (let i = 0; i < n * 2; i++) { const q = (t * .6 + i * 37) % 62; O('#fff3b080', x + (i * 53 + 11) % w, VH - q, 2 + i % 3); }
    for (let i = 0; i <= n * 2; i++) O('#fffaf0', x + Math.min(w - 6, Math.max(6, i * 18)), y + 5 + Math.sin(t / 14 + i) * 2, 10);
    if (n > 2) T('SOPRONI', x + w / 2, y + 46, '#fff', Math.min(26, n * 7), 'center', '#9a5b00');
    c += n;
  }
}

/* ---------- szereplők ---------- */
function drawHero(p, t, dead) {
  g.save(); g.translate(p.x + p.w / 2, p.y + p.h);
  if (dead) g.rotate(dead * .12);
  if (p.inv > 0 && !dead && (t >> 2) % 2) g.globalAlpha = .4;
  if (p.sh) { g.strokeStyle = '#ff5b5b'; g.lineWidth = 3; g.setLineDash([8, 5]); g.beginPath(); g.ellipse(0, -28, 32, 40, 0, 0, 7); g.stroke(); g.setLineDash([]); }
  g.scale(p.face, 1);
  const run = Math.abs(p.vx) > .5 && p.on, a = run ? Math.sin(t / 2.6) * 7 : p.on ? 0 : 6;
  LN('#2c3e66', 7, -5, -14, -5 - a, -3); LN('#2c3e66', 7, 5, -14, 5 + a, -3);
  RR('#3a2418', -10 - a, -5, 11, 5, 2); RR('#3a2418', 1 + a, -5, 11, 5, 2);
  RR('#a9c95c', -12, -27, 24, 16, 4);
  for (let i = 0; i < 3; i++) R('#eef3d880', -9 + i * 8, -27, 3, 16);
  R('#eef3d880', -12, -21, 24, 3);
  LN('#a9c95c', 6, -11, -23, -16, p.on ? -14 + a * .5 : -32); LN('#a9c95c', 6, 11, -23, 16, p.on ? -14 - a * .5 : -32);
  if (IMG.fej) g.drawImage(IMG.fej, -17, -62 + (run ? Math.abs(a) * .2 : 0), 35, 47); else O('#d9a27a', 0, -40, 17);
  g.restore();
}
/* Fényképes autók: assets/bora.png és assets/audi.png, mindkettő balra néz.
   rims: a külön forgatott felnik [közép x, közép y, sugár x, sugár y], plate: rendszám [közép x, közép y, fél szélesség, fél magasság, lejtés], a kép arányában. */
const CARS = {
  bora: { w: 110, rims: [[.2327, .8, .0715, .198], [.7967, .8, .0715, .198]], name: ['PETYA', 3, 13], type: ['1.9 TDI', 51] },
  audi: { w: 94, rims: [[.598, .774, .0514, .167], [.9665, .53, .0293, .125]], plate: [.144, .752, .076, .041, .151], name: ['GERZSÓ', -17, 30], type: ['A3 1.9 PDTDI', 62] },
};
function drawCar(e) {
  const C = CARS[e.t], im = IMG[e.t], s = (e.vx || e.go) > 0 ? -1 : 1, cx = e.x + e.w / 2, by = e.y + e.h;
  if (im) {
    const w = C.w, h = w * im.height / im.width, img = () => g.drawImage(im, 0, 0, w, h);
    g.save(); g.imageSmoothingQuality = 'high'; g.translate(cx, by + 1); g.scale(s, 1); g.translate(-w / 2, -h); img();
    for (const [x, y, rx, ry] of C.rims) {
      g.save(); g.translate(x * w, y * h); g.scale(rx * w, ry * h); g.beginPath(); g.arc(0, 0, 1, 0, 7); g.clip();
      g.rotate(e.x / 9 * s); g.scale(1 / rx / w, 1 / ry / h); g.translate(-x * w, -y * h); img(); g.restore();
    }
    if (C.plate && s < 0) { // jobbra menet se legyen tükörírás a rendszámon
      const [x, y, a, b, q] = C.plate, X = a * w, Y = b * h, d = X * q;
      g.save(); g.translate(x * w, y * h); g.beginPath(); g.moveTo(-X, -Y - d); g.lineTo(X, -Y + d); g.lineTo(X, Y + d); g.lineTo(-X, Y - d); g.clip();
      g.transform(-1, -2 * q, 0, 1, 0, 0); g.translate(-x * w, -y * h); img(); g.restore();
    }
    g.restore();
  }
  T(C.name[0], cx + C.name[1] * s, by - C.name[2], '#fff', 11, 'center', '#333'); T(C.type[0], cx, by - C.type[1], '#fff', 14, 'center', '#333');
}
function drawBike(e) {
  const x = e.x, y = e.y + e.h, f = (e.vx || e.go) > 0;
  g.save(); if (f) { g.translate(2 * x + e.w, 0); g.scale(-1, 1); }
  for (const q of [10, 34]) { g.strokeStyle = '#1c1c1c'; g.lineWidth = 3; g.beginPath(); g.arc(x + q, y - 10, 9, 0, 7); g.stroke(); for (let i = 0; i < 3; i++) { const a = e.x / 9 + i * 1.05; LN('#888', 1, x + q - Math.cos(a) * 8, y - 10 - Math.sin(a) * 8, x + q + Math.cos(a) * 8, y - 10 + Math.sin(a) * 8); } }
  LN('#e0312b', 3.5, x + 10, y - 10, x + 15, y - 26, x + 31, y - 24, x + 22, y - 10, x + 34, y - 10, x + 31, y - 24); LN('#e0312b', 3.5, x + 22, y - 10, x + 15, y - 26);
  LN('#222', 3, x + 15, y - 26, x + 13, y - 33, x + 6, y - 32); RR('#222', x + 25, y - 31, 14, 5, 2);
  O('#fff', x + 9, y - 27, 5); O('#fff', x + 18, y - 28, 5); O('#000', x + 7.5, y - 26, 2.2); O('#000', x + 16, y - 27, 2.2); LN('#000', 2.5, x + 3, y - 35, x + 12, y - 31); LN('#000', 2.5, x + 24, y - 36, x + 15, y - 32);
  g.restore();
}
function drawSpider(e, t) {
  const x = e.x + 18, y = e.y + 12; if (e.thread > 0) LN('#ddd', 1.5, x, 0, x, y);
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) LN('#1d1420', 2.5, x, y, x + s * (12 + i * 2), y - 10 + i * 4 + Math.sin(t / 3 + i) * 2, x + s * (15 + i * 2), y + 12);
  O('#2b1d33', x, y, 11); O('#d33', x - 4, y - 2, 3); O('#d33', x + 4, y - 2, 3);
}
function flag(x, y, it, t) {
  R('#ddd', x - 3, y, 6, 12 * TS - y); O('#ffd23f', x, y, 6);
  const c = it ? ['#1f9a4a', '#fff', '#d6303a'] : ['#d6303a', '#fff', '#3a8a4d'];
  for (let i = 0; i < 24; i++) { const w = Math.sin(t / 9 + i / 4) * 2.5; if (it) R(c[Math.floor(i / 8)], x + 3 + i * 2.6, y + 8 + w, 3, 42); else c.forEach((k, j) => R(k, x + 3 + i * 2.6, y + 8 + w + j * 14, 3, 14.5)); }
}
function drawFood(k, x, y) {
  if (k === 'hagyma') { O('#b8662e', x, y + 2, 13); P('#b8662e', x - 6, y - 8, x, y - 20, x + 6, y - 8); LN('#8a4519', 1.5, x, y - 14, x - 5, y + 12); LN('#8a4519', 1.5, x, y - 14, x + 5, y + 12); }
  if (k === 'paprika') { g.fillStyle = '#d8271f'; g.beginPath(); g.moveTo(x - 10, y - 10); g.quadraticCurveTo(x + 18, y - 14, x + 6, y + 16); g.quadraticCurveTo(x - 10, y + 8, x - 10, y - 10); g.fill(); LN('#2f8a3a', 4, x - 4, y - 11, x - 8, y - 18); }
  if (k === 'hus') { RR('#b4433c', x - 15, y - 10, 30, 22, 9); RR('#e9a79b', x - 9, y - 5, 12, 10, 5); O('#fff', x + 9, y + 2, 4); }
  if (k === 'sor') { RR('#2f6b2a', x - 8, y - 9, 16, 25, 4); R('#2f6b2a', x - 3.5, y - 20, 7, 12); R('#ffd23f', x - 4.5, y - 22, 9, 4); R('#fff', x - 8, y - 3, 16, 12); T('SÖR', x, y + 3.5, '#a02', 7.5); }
  if (k === 'krumpli') { g.fillStyle = '#c99a4f'; g.beginPath(); g.ellipse(x, y, 16, 12, .3, 0, 7); g.fill(); O('#8f6a2c', x - 5, y - 2, 2); O('#8f6a2c', x + 6, y + 3, 2); }
}
/* Bossfejek: h = magasság a játékban, cx/cy = az áll helye a képen (0–1), ez kerül a nyakra */
const HEADS = { 1: { h: 72, cx: .525, cy: 1 }, 2: { h: 74, cx: .39, cy: 1 }, 3: { h: 94, cx: .39, cy: .75 }, 4: { h: 58, cx: .5, cy: 1 } };
/* Szabolcs és az MTZ-50 (assets/traktor.png, balra néz); a fülkében a feje: assets/boss4.png, ha van */
function drawTractor(b, t) {
  const im = IMG.traktor, w = 200, h = w * .887, idle = b.a === 1 ? (b.st === 1 ? 2.2 : .7) : 0;
  g.save(); g.translate(b.x - 12 + (b.ouch > 0 ? Math.sin(t) * 4 : 0), b.y + b.h - h + 2 + Math.sin(t * 1.3) * idle);
  const hx = 126, hy = 84, H = HEADS[4], face = IMG.boss4;
  if (im) {
    g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, w, h);
    for (const [x, y, rx, ry] of [[.833, .725, .104, .143], [.278, .848, .066, .09]]) { // felnik
      g.save(); g.translate(x * w, y * h); g.scale(rx * w, ry * h); g.beginPath(); g.arc(0, 0, 1, 0, 7); g.clip();
      g.rotate(b.x / 30); g.scale(1 / rx / w, 1 / ry / h); g.translate(-x * w, -y * h); g.drawImage(im, 0, 0, w, h); g.restore();
    }
  } else { R('#c81e1e', 16, 84, 130, 50); R('#a01515', 90, 40, 76, 60); O('#222', 56, 150, 25); O('#222', 164, 136, 40); }
  g.translate(hx, hy); g.rotate(Math.sin(t / 11) * .07);
  if (face) { const iw = H.h * face.width / face.height; g.drawImage(face, -iw * H.cx, -H.h * H.cy, iw, H.h); }
  else {
    O('#d9a27a', 0, -21, 18); O('#d9a27a', 17, -20, 4);
    g.fillStyle = '#2f5d34'; g.beginPath(); g.arc(0, -25, 19, Math.PI, 0); g.fill(); RR('#264b2a', -30, -28, 30, 6, 3); T('MTZ', 1, -33, '#fff', 9);
    O('#222', -10, -19, 2.4); O('#222', 1, -19, 2.4); LN('#4a3a2c', 3, -15, -25, -6, -22); LN('#4a3a2c', 3, 5, -25, -3, -22);
    RR('#5a4636', -14, -13, 19, 6, 3); if (b.sayN > 0 && t % 20 < 11) O('#6b1a1a', -4, -5, 3.2);
  }
  g.restore();
  T('MTZ-50', b.x + 40, b.y + b.h - 62, '#fff', 11, 'center', '#701010');
}
function drawLog(x, y, a) {
  g.save(); g.translate(x, y); g.rotate(a);
  P('#a8713c', -21, -8, 17, -8, 21, 8, -21, 8); P('#e3b878', -21, -8, 17, -8, 19, 0, -21, -1); LN('#c08f50', 1.5, -16, -4, 12, -5); LN('#7a4d25', 1.5, -18, 4, 16, 4);
  P('#f0cf98', -21, -8, -15, 0, -21, 8); g.restore();
}
function drawBoss(b, t) {
  if (b.k === 4) return drawTractor(b, t);
  const x = b.x + 30, y = b.y + 90, skin = '#dfae8a', [top, low] = [0, ['#f4efec', '#5b79b5'], ['#efe6d6', '#8d7a66'], ['#7387b0', '#3a4260']][b.k];
  g.save(); if (b.ouch > 0) g.translate(Math.sin(t) * 4, 0);
  LN(low, 9, x - 8, y - 26, x - 9, y - 4); LN(low, 9, x + 8, y - 26, x + 9, y - 4); RR('#2b2b35', x - 17, y - 6, 14, 6, 3); RR('#2b2b35', x + 3, y - 6, 14, 6, 3);
  R(skin, x - 5, y - 62, 10, 10);
  RR(top, x - 16, y - 56, 32, 34, 7);
  if (b.k === 1) for (const q of [-8, 0, 8]) O('#e79ab4', x + q, y - 32 + Math.abs(q) / 4, 2.6);
  if (b.k === 2) { for (let q = -14; q <= 14; q += 7) O('#fffaf0', x + q, y - 23, 4.5); O('#fffaf0', x + 6, y - 38, 4.5); O('#d9c7a8', x + 6, y - 38, 1.8); }
  if (b.k === 3) { RR('#fff', x - 11, y - 46, 22, 32, 4); T('♥', x, y - 30, '#c8452f', 14); }
  const w = Math.sin(t / 8) * 10; LN(skin, 7, x + 15, y - 50, x + 30, y - 38); LN(skin, 7, x - 15, y - 50, x - 32, y - 58 + w);
  if (b.k < 3) { LN(top, 10, x + 13, y - 51, x + 20, y - 46); LN(top, 10, x - 13, y - 51, x - 21, y - 53 + w * .4); }
  if (b.k === 1) { R('#fff', x + 22, y - 48, 20, 26); T('÷', x + 32, y - 35, '#c22', 16); }
  if (b.k === 3) drawSpoon(x - 38, y - 74 + w, -1.2);
  const im = IMG['boss' + b.k], hy = y - 84;
  if (im) { const H = HEADS[b.k], iw = H.h * im.width / im.height; g.translate(x, y - 53); g.rotate(Math.sin(t / 13) * .06); g.drawImage(im, -iw * H.cx, -H.h * H.cy, iw, H.h); }
  else {
    const hair = ['', '#7a4a22', '#e0b04a', '#5b2b1c'][b.k];
    O(hair, x, hy - 5, 28); if (b.k === 1) { O(hair, x - 29, hy + 2, 10); O(hair, x + 29, hy + 2, 10); } if (b.k === 2) R(hair, x - 28, hy - 4, 56, 32); if (b.k === 3) O(hair, x, hy - 34, 13);
    O(skin, x, hy, 23); P(hair, x - 23, hy - 6, x - 12, hy - 25, x + 12, hy - 25, x + 23, hy - 6, x, hy - 13);
    O('#222', x - 8, hy, 3); O('#222', x + 8, hy, 3); LN('#222', 2.5, x - 14, hy - 8, x - 4, hy - 5); LN('#222', 2.5, x + 14, hy - 8, x + 4, hy - 5);
    if (b.k === 2) { g.strokeStyle = '#222'; g.lineWidth = 2; g.beginPath(); g.arc(x - 8, hy, 7, 0, 7); g.moveTo(x + 15, hy); g.arc(x + 8, hy, 7, 0, 7); g.stroke(); }
    if (b.a === 2) { g.strokeStyle = '#922'; g.lineWidth = 3; g.beginPath(); g.arc(x, hy + 7, 7, .2, 2.9); g.stroke(); } else { g.fillStyle = '#7a1f1f'; g.beginPath(); g.ellipse(x, hy + 12, 6, t % 40 < 20 ? 5 : 2, 0, 0, 7); g.fill(); }
  }
  g.restore();
}
function drawSpoon(x, y, a) { g.save(); g.translate(x, y); g.rotate(a); LN('#b07a3e', 6, -4, 0, 26, 0); g.fillStyle = '#c48d4c'; g.beginPath(); g.ellipse(-13, 0, 13, 9, 0, 0, 7); g.fill(); g.fillStyle = '#94642f'; g.beginPath(); g.ellipse(-13, 0, 8, 5, 0, 0, 7); g.fill(); g.restore(); }
function bubble(s, x, y) {
  g.font = '700 20px "Trebuchet MS","Segoe UI",sans-serif'; const w = g.measureText(s).width + 30;
  x = Math.max(w / 2 + 12, Math.min(x, VW - w / 2 - 12)); RR('#111', x - w / 2 - 3, y - 23, w + 6, 46, 14); RR('#fff', x - w / 2, y - 20, w, 40, 12); P('#fff', x + 10, y + 18, x + 34, y + 18, x + 30, y + 36); T(s, x, y + 1, '#b3122d', 20);
}
function drawEnt(W, e, t) {
  if (e.x + e.w < W.cam - 260 || e.x > W.cam + VW + 60) return;
  const x = e.x, y = e.y, cx = x + e.w / 2, by = y + e.h;
  switch (e.t) {
    case 'bike': return drawBike(e);
    case 'audi': case 'bora': if (e.sky && !e.a) return; return drawCar(e);
    case 'spider': return drawSpider(e, t);
    case 'mos': if (!e.a) return; RR('#f4f4f4', x, y, 40, 44, 4); R('#c9ced6', x, y, 40, 10); O('#555', cx, y + 27, 13); O('#8fc7e8', cx, y + 27, 9); O('#d33', x + 33, y + 5, 2.5); return;
    case 'rekesz': if (!e.a) return; R('#c62a1f', x, y + 10, 44, 24); for (let i = 0; i < 4; i++) { R('#5a3a12', x + 4 + i * 10, y, 6, 14); } T('SÖR', cx, y + 23, '#fff', 14); return;
    case 'pop': if (!e.a) return; g.save(); g.beginPath(); g.rect(x - 5, y - 20, 50, e.h + 20); g.clip(); g.translate(0, 36 - Math.min(8, e.a) * 4.5 - 10); drawTile('^', x, y, null); g.restore(); return;
    case 'plat': g.save(); if (e.drop && e.a) g.translate(Math.sin(t) * 2, 0); RR('#a86a1d', x, y, e.w, 18, 9); RR('#eab04f', x + 2, y, e.w - 4, 12, 7); RR('#fffbe8', x + 9, y - 1, e.w - 18, 7, 4); for (let i = 0; i < e.w / 16 - 1; i++) R('#f7d774', x + 14 + i * 16, y + (i % 2), 7, 3); g.restore(); return;
    case 'bottle': g.save(); g.translate(cx, y + 22); if (!e.up2) g.rotate(Math.PI); RR('#2f6b2a', -9, -10, 18, 32, 4); R('#2f6b2a', -4, -22, 8, 14); R('#ffd23f', -5, -24, 10, 5); R('#fff', -9, -2, 18, 14); T('SÖR', 0, 5, '#a02', 8); g.restore(); return;
    case 'goal': return flag(cx, y, 0, t);
    case 'olasz': return flag(cx, y, 1, t);
    case 'check': R('#f2e3bd', x, y + 24, 80, 56); R('#5a3a1c', x + 8, y + 34, 64, 20); for (let i = 0; i < 5; i++) R(i % 2 ? '#fff' : '#d6303a', x - 6 + i * 18.4, y + 8, 18.4, 18); T('LÁNGOS', x + 40, y + 45, '#ffd23f', 14); RR(e.a ? '#2f9e54' : '#777', x + 4, y - 16, 72, 20, 5); T(e.a ? 'MENTVE' : 'ZÁRVA', x + 40, y - 5, '#fff', 13); return;
    case 'sign': { const l = e.txt.split('\n'); g.font = '700 14px "Trebuchet MS","Segoe UI",sans-serif'; const w = Math.max(...l.map(s => g.measureText(s).width)) + 22, h = 12 + l.length * 18; R('#5b3b1e', cx - 4, by - 40, 8, 40); RR('#5b3b1e', cx - w / 2 - 3, by - 40 - h - 3, w + 6, h + 6, 5); RR('#e6bf7f', cx - w / 2, by - 40 - h, w, h, 4); l.forEach((s, i) => T(s, cx, by - 40 - h + 15 + i * 18, '#3b2208', 14)); return; }
    case 'rudi': RR('#d6303a', x, y, 34, 16, 4); for (let i = 0; i < 4; i++) O('#fff', x + 5 + i * 8, y + 8, 2.6); return;
    case 'palinka': R('#e6f3ff', x + 7, y, 6, 10); RR('#cfe6f7', x, y + 9, 20, 23, 5); T('P', x + 10, y + 21, '#8a2be2', 14); return;
    case 'pista': RR('#c81e14', x, y + 5, 24, 25, 4); R('#eee', x + 1, y, 22, 7); T('EP', cx, y + 19, '#ffe14d', 13); return;
    case 'num': T(e.txt, cx, y + 15, e.sym ? '#ff6b5e' : '#fff', 32, 'center', '#1c2b22'); return;
    case 'spoon': return drawSpoon(cx, y + 8, t * .35);
    case 'fa': return drawLog(cx, y + 9, t * .22 + x / 60);
    case 'food': if (by < 12 * TS - 2) { P('#e23e57', cx - 26, y - 20, cx, y - 46, cx + 26, y - 20); LN('#fff', 1.5, cx - 25, y - 20, cx, y, cx + 25, y - 20); } O('#ffffff66', cx, y + 16, 21 + Math.sin(t / 6) * 3); return drawFood(e.kind, cx, y + 16);
    case 'boss': return drawBoss(e, t);
  }
}
