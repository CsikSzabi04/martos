/* Játékmotor: tiszta logika, rajzolás nélkül (a tools/bot.js is ezt futtatja). */
const TS = 36, ROWS = 15, VW = 960, VH = 540;
const GRAV = .55, JUMP = 13.2, SPEED = 5;
const SOLID = new Set([...'#XB?RPEbUFT']);
const DIM = {
  bike: [44, 32], audi: [92, 42], bora: [100, 34], spider: [36, 24], mos: [40, 44], rekesz: [44, 34],
  pop: [36, 26], plat: [108, 16], bottle: [18, 44], goal: [10, 200], olasz: [10, 104], check: [80, 80],
  sign: [10, 60], rudi: [34, 16], palinka: [20, 32], pista: [24, 30], boss: [60, 90],
  fa: [42, 18], num: [34, 30], spoon: [50, 16], food: [32, 32],
};
const ENEMY = { bike: 1, audi: 1, bora: 1, spider: 1 };
const FOODS = ['hagyma', 'paprika', 'hus', 'krumpli'];

function makeEnt(t, x, y, o) {
  const [w, h] = DIM[t];
  return Object.assign({ t, x, y: y - h, w, h, vx: 0, vy: 0, a: 0 }, o);
}

function newWorld(li, cp, seed) {
  const L = LEVELS[li].make();
  const W = {
    li, grid: L.grid, w: L.grid.length, ents: L.ents, t: 0, seed: seed || 7, coins: 0, dead: null, win: 0,
    ev: [], fall: [], lock: null, cp: cp || 0, cam: 0,
    p: { x: 60, y: 11 * TS - 52, w: 28, h: 52, vx: 0, vy: 0, on: 0, face: 1, coy: 0, jb: 0, pj: 0, hj: 0, sh: 0, inv: 0, rev: 0, fast: 0, plat: -1 },
  };
  if (cp) {
    const all = W.ents.filter(e => e.t === 'check'), c = all[Math.min(cp, all.length) - 1];
    all.slice(0, cp).forEach(e => { e.a = 1; });
    W.p.x = c.x + 26; W.p.y = c.y + c.h - W.p.h; c.a = 1; W.p.inv = 45;
    W.ents = W.ents.filter(e => !(e.x < c.x && (ENEMY[e.t] || e.t === 'mos' || e.t === 'rekesz')));
  }
  W.cam = camTarget(W);
  return W;
}
function camTarget(W) {
  const c = Math.max(0, Math.min(W.w * TS - VW, W.p.x - VW * .38));
  return W.lock ? W.lock[0] : c;
}
function rnd(W) { W.seed = (W.seed * 16807) % 2147483647; return W.seed / 2147483647; }
function tile(W, c, r) {
  if (c < 0 || c >= W.w) return '#';
  if (r < 0 || r >= ROWS) return '.';
  return W.grid[c][r];
}
const isSolid = (W, c, r) => SOLID.has(tile(W, c, r));

function moveX(W, o) {
  o.x += o.vx;
  const r0 = Math.floor(o.y / TS), r1 = Math.floor((o.y + o.h - 1) / TS);
  const c = Math.floor((o.vx > 0 ? o.x + o.w - .01 : o.x) / TS);
  if (o.vx) for (let r = r0; r <= r1; r++) if (isSolid(W, c, r)) {
    o.x = o.vx > 0 ? c * TS - o.w : (c + 1) * TS;
    return true;
  }
  return false;
}
/* vissza: 1 = talajt ért, -1 = beverte a fejét, 0 = levegő */
function moveY(W, o, isP) {
  const oldTop = o.y;
  o.y += o.vy;
  const c0 = Math.floor(o.x / TS), c1 = Math.floor((o.x + o.w - .01) / TS);
  if (o.vy >= 0) {
    const r = Math.floor((o.y + o.h) / TS);
    for (let c = c0; c <= c1; c++) if (isSolid(W, c, r)) { o.y = r * TS - o.h; return 1; }
  } else {
    const r = Math.floor(o.y / TS), hit = [];
    for (let c = c0; c <= c1; c++)
      if (isSolid(W, c, r) || (isP && tile(W, c, r) === 'H' && oldTop >= (r + 1) * TS - .01)) hit.push(c);
    if (hit.length) {
      o.y = (r + 1) * TS;
      if (isP) {
        const m = (o.x + o.w / 2) / TS - .5;
        bump(W, hit.sort((a, b) => Math.abs(a - m) - Math.abs(b - m))[0], r);
      }
      return -1;
    }
  }
  return 0;
}
function bump(W, c, r) {
  const ch = W.grid[c] && r >= 0 ? W.grid[c][r] : '#', x = c * TS, y = r * TS;
  const item = { R: 'rudi', P: 'palinka', E: 'pista' }[ch];
  if (ch === 'B') { W.grid[c][r] = '.'; W.ev.push(['break', x, y]); return; }
  if (ch === '?') { W.coins++; W.ev.push(['coin', x + 18, y - 20]); }
  else if (item) { W.ents.push(makeEnt(item, x + 4, y - 1, { a: 1, vx: 1.4 })); W.ev.push(['item', x, y]); }
  else if (ch === 'b') { W.ents.push(makeEnt('bike', x, y - 1, { a: 1, vx: -1.8 })); W.ev.push(['bell', x, y]); }
  else if (ch === 'H') W.ev.push(['hidden', x, y]);
  else { W.ev.push(['bump', x, y]); return; }
  W.grid[c][r] = 'U';
}

function die(W, cause, extra) { if (!W.dead) { W.dead = { cause, extra }; W.ev.push(['die', W.p.x, W.p.y]); } }
function hurt(W, cause, extra) {
  const p = W.p;
  if (p.inv > 0 || W.dead) return;
  if (p.sh) { p.sh = 0; p.inv = 90; W.ev.push(['shield', p.x, p.y]); return; }
  die(W, cause, extra);
}
const hit = (p, e, m) => p.x + p.w > e.x + m && p.x < e.x + e.w - m && p.y + p.h > e.y + m && p.y < e.y + e.h - m;

function step(W, I) {
  W.ev = [];
  W.t++;
  if (W.dead || W.win) return;
  const p = W.p;
  let l = I.l, r = I.r;
  if (p.rev > 0) { p.rev--; [l, r] = [r, l]; }
  if (p.fast > 0) p.fast--;
  if (p.inv > 0) p.inv--;
  const max = p.fast > 0 ? 7.5 : SPEED, dir = (r ? 1 : 0) - (l ? 1 : 0);
  if (dir) { p.vx += dir * (p.on ? .6 : .45) * (p.vx * dir < 0 ? 1.6 : 1); p.face = dir; }
  else p.vx *= p.on ? .78 : .93;
  if (Math.abs(p.vx) < .08) p.vx = 0;
  p.vx = Math.max(-max, Math.min(max, p.vx));
  if (I.j && !p.pj) p.jb = 7;
  p.pj = I.j ? 1 : 0;
  if (p.jb > 0) p.jb--;
  p.coy = p.on ? 6 : p.coy - 1;
  if (p.jb > 0 && p.coy > 0) { p.vy = -JUMP; p.jb = p.coy = 0; p.hj = 1; p.plat = -1; W.ev.push(['jump', p.x, p.y]); }
  if (p.hj && !I.j && p.vy < -5) p.vy = -5;
  p.vy = Math.min(p.vy + GRAV, 14);

  // mozgó lángosok (platformok)
  W.ents.forEach((e, i) => {
    if (e.t !== 'plat') return;
    const ox = e.x, oy = e.y;
    if (e.drop) {
      if (p.plat === i) e.a++;
      if (e.a > 18) { e.vy += .4; e.y += e.vy; }
    } else {
      const s = Math.sin((W.t + (e.ph || 0)) / (e.sp || 60));
      e.x = e.x0 + (e.rx || 0) * TS * s; e.y = e.y0 + (e.ry || 0) * TS * s;
    }
    if (p.plat === i) { p.x += e.x - ox; p.y = e.y - p.h; if (e.y > oy) p.vy = Math.max(p.vy, 0); }
  });
  moveX(W, p) && (p.vx = 0);
  if (W.lock) p.x = Math.max(W.lock[0], Math.min(W.lock[1] - p.w, p.x));
  const wasBottom = p.y + p.h, m = moveY(W, p, true);
  p.on = 0; p.plat = -1;
  if (m === 1) {
    p.vy = 0; p.on = 1; p.hj = 0;
    const rr = Math.floor((p.y + p.h) / TS);
    for (let c = Math.floor(p.x / TS); c <= Math.floor((p.x + p.w - .01) / TS); c++)
      if (tile(W, c, rr) === 'F' && !W.fall.some(f => f.c === c)) W.fall.push({ c, n: 11 });
  } else if (m === -1) p.vy = 0;
  if (p.vy >= 0 && !p.on) W.ents.forEach((e, i) => {
    if (e.t === 'plat' && p.x + p.w > e.x && p.x < e.x + e.w && wasBottom <= e.y + 8 && p.y + p.h >= e.y) {
      p.y = e.y - p.h; p.vy = 0; p.on = 1; p.hj = 0; p.plat = i;
    }
  });
  W.fall = W.fall.filter(f => {
    if (--f.n > 0) return true;
    for (let r = 0; r < ROWS; r++) if (W.grid[f.c][r] === 'F') { W.grid[f.c][r] = '.'; W.ev.push(['fallTile', f.c * TS, r * TS]); }
    return false;
  });

  // csempék: apró, tüske, sör
  for (let c = Math.floor((p.x + 5) / TS); c <= Math.floor((p.x + p.w - 5) / TS); c++)
    for (let r = Math.floor((p.y + 4) / TS); r <= Math.floor((p.y + p.h - 1) / TS); r++) {
      const ch = tile(W, c, r);
      if (ch === 'o') { W.grid[c][r] = '.'; W.coins++; W.ev.push(['coin', c * TS + 18, r * TS]); }
      else if (ch === '^' && p.y + p.h > r * TS + 14) hurt(W, 'tuske');
      else if (ch === '~' && p.y + p.h > r * TS + 16) return die(W, 'sor');
    }
  if (p.y > VH + 30) return die(W, 'godor');

  for (const e of W.ents) { stepEnt(W, e, p, wasBottom); if (W.dead || W.win) break; }
  W.ents = W.ents.some(e => e.rm) ? W.ents.filter(e => !e.rm) : W.ents;
  W.cam += (camTarget(W) - W.cam) * (W.lock ? .08 : .2);
}

function stepEnt(W, e, p, wasBottom) {
  if (e.rm) return;
  const pc = p.x + p.w / 2, ec = e.x + e.w / 2;
  switch (e.t) {
    case 'bike': case 'audi': case 'bora': case 'spider': {
      if (!e.a) {
        if (pc > ec - e.trig * TS && (!e.sky || pc < ec + 3 * TS)) { e.a = 1; e.vx = e.go; if (e.t !== 'bike') W.ev.push([e.t, e.x, e.y]); }
        else if (e.sky) return;
      }
      e.age = (e.age || 0) + 1;
      if (e.t === 'spider' && e.a) {
        if (e.thread > 0) { e.thread--; e.y += 5; if (isSolid(W, Math.floor(ec / TS), Math.floor((e.y + e.h + 5) / TS))) e.thread = 0; break; }
        if (e.on && e.age % 30 === 0) e.vx = Math.sign(pc - ec) * e.sp;
        if (e.on && e.hop && e.age % 70 === 0) e.vy = -9;
      }
      e.vy = Math.min(e.vy + GRAV, 13);
      if (e.on && e.edge && !isSolid(W, Math.floor((e.vx > 0 ? e.x + e.w : e.x) / TS), Math.floor((e.y + e.h + 4) / TS))) e.vx = -e.vx;
      const v = e.vx; if (moveX(W, e)) e.vx = -v;
      if (W.lock && (e.x < W.lock[0] || e.x + e.w > W.lock[1])) { e.x = Math.max(W.lock[0], Math.min(W.lock[1] - e.w, e.x)); e.vx = -v; }
      const was = e.on; e.on = moveY(W, e) === 1;
      if (e.on) { if (!was && e.vy > 8) W.ev.push(['thud', ec, e.y + e.h]); e.vy = 0; }
      if (tile(W, Math.floor(ec / TS), Math.floor((e.y + e.h - 14) / TS)) === '~') { W.ev.push(['splash', ec, e.y + e.h]); e.rm = 1; return; }
      if (e.y > VH + 80 || e.x + e.w < W.cam - 900) { e.rm = 1; return; }
      break;
    }
    case 'mos': case 'rekesz':
      if (!e.a) { if (Math.abs(pc - ec) < e.trig * TS) { e.a = 1; W.ev.push(['whistle', ec, 0]); } return; }
      e.vy = Math.min(e.vy + .7, 15);
      if (moveY(W, e) === 1) { e.rm = 1; W.ev.push(['crash', ec, e.y + e.h]); return; }
      if (e.y > VH) e.rm = 1;
      if (hit(p, e, 4)) hurt(W, e.t);
      return;
    case 'pop':
      if (!e.a) { if (pc > ec - e.trig * TS && pc < ec + 3 * TS) { e.a = 1; W.ev.push(['pop', ec, e.y]); } return; }
      if (e.a < 8) e.a++;
      if (e.a > 4 && hit(p, e, 6)) hurt(W, 'tuske');
      return;
    case 'bottle': {
      const k = (W.t + (e.ph || 0)) % e.per, d = 78;
      e.up2 = k < d / 2 ? 1 : 0;
      e.y = k < d ? e.y0 - e.pow * TS * 4 * (k / d) * (1 - k / d) : VH + 50;
      if (k === 1) W.ev.push(['plop', ec, e.y0]);
      if (hit(p, e, 3)) hurt(W, 'uveg');
      return;
    }
    case 'rudi': case 'palinka': case 'pista':
      e.vy = Math.min(e.vy + GRAV, 12);
      if (moveX(W, e)) e.vx = -1.4 * Math.sign(e.vx || 1);
      if (e.vx === 0) e.vx = 1.4;
      if (moveY(W, e) === 1) e.vy = 0;
      if (e.y > VH) e.rm = 1;
      if (hit(p, e, 0)) {
        e.rm = 1;
        if (e.t === 'rudi') p.sh = 1; else if (e.t === 'palinka') p.rev = 300; else p.fast = 300;
        W.ev.push([e.t, p.x, p.y]);
      }
      return;
    case 'check':
      if (!e.a && pc > e.x) { e.a = 1; W.cp = W.ents.filter(q => q.t === 'check' && q.x <= e.x).length; W.ev.push(['check', e.x, e.y]); }
      return;
    case 'olasz':
      if (Math.abs(pc - ec) < 20 && p.y + p.h > e.y + 6) die(W, 'olasz');
      return;
    case 'goal':
      if (e.runs > 0 && ec - pc < 3 * TS && !e.left) { e.runs--; e.left = e.far || 7 * TS; W.ev.push(['flagrun', e.x, e.y]); }
      if (e.left > 0) { e.x += 9; e.left -= 9; if (e.left <= 0) e.left = 0; return; }
      if (Math.abs(pc - ec) < 20) { W.win = 1; W.ev.push(['win', e.x, e.y]); }
      return;
    case 'num': case 'spoon': case 'food': case 'fa': return stepShot(W, e, p);
    case 'boss': return stepBoss(W, e, p, wasBottom);
    default: return;
  }
  // ellenség–játékos ütközés
  if (!hit(p, e, 5)) return;
  if (p.vy > 0 && wasBottom <= e.y + 16) {
    p.vy = -9.5; p.hj = 0; p.y = e.y - p.h;
    if (e.t === 'bike' || e.t === 'spider') {
      e.rm = 1; W.ev.push(['stomp', ec, e.y, e.t]);
      const b = W.ents.find(q => q.t === 'boss');
      if (e.t === 'spider' && b && b.a && b.k === 2) bossHit(W, b);
    } else W.ev.push(['honk', ec, e.y]);
  } else hurt(W, e.t);
}

/* ---------- FŐBOSSOK ---------- */
const BOSS = {
  1: { name: 'A MATEK-TAGADÓ', hp: 3, line: 'De nem akarok matekozni!', end: 'Jó, kész a lecke. Mehetek telózni?', tip: 'Kapd el a HELYES eredményt! A többi szám öl.' },
  2: { name: 'A MINDENT JOBBAN TUDÓ', hp: 6, line: 'Én jobban tudom, mint te!', end: 'Jó, ezt most te tudtad jobban. Egyszer.', tip: 'Ugorj rá a pókokra!' },
  3: { name: 'AZ ASSZONY', hp: 4, line: 'FŐZZ MAGADRA!', end: 'Na ugye, hogy tudsz te főzni!', tip: 'Szedd össze a pörkölt hozzávalóit, és kerüld a fakanalat!' },
  4: { name: 'SZABOLCS, A SÓGOR', hp: 8, end: 'Jól van, sógor. Igyunk egyet!', tip: 'Lopd el a söreit! A fát ugord ki, a traktort ugord át!' },
};
const SAY = { // Szabolcs beszólásai
  fa: ['Nyesze, hasított fa!', 'Ezzel gyújtsatok be!', 'Télire jó lesz!', 'Ez bükk ám, nem holmi nyárfa!', 'Kell még egy köbméter?', 'Jövőre te hasogatsz!'],
  sor: ['Elloptad a söröm!', 'Az is az enyém volt!', 'Még hideg volt!!', 'Sógor, ezt nem felejtem el!', 'Azt vendégnek tartogattam!'],
  bringa: ['Bicikli? Enyém erősebb >:)'],
  roham: ['Félre, jön az ötvenes!', 'MTZ-50! Nem kér, csak megy!', 'Fék? Az minek?'],
};
function bossHit(W, b) {
  b.hp--; b.ouch = 40; if (b.k === 4) say(b, 'sor'); W.ev.push(['bossHit', b.x, b.y]);
  if (b.hp <= 0) {
    b.a = 2; W.lock = null; W.ev.push(['bossWin', b.x, b.y]);
    W.ents.forEach(e => { if (['num', 'spoon', 'food', 'spider', 'fa', 'bike'].includes(e.t)) e.rm = 1; });
  } else if (b.k === 1) { newQuestion(W, b); W.ents.forEach(e => { if (e.t === 'num') e.rm = 1; }); }
}
function newQuestion(W, b) {
  const op = '+-×÷'[Math.floor(rnd(W) * 4)], n = (a, z) => a + Math.floor(rnd(W) * (z - a + 1));
  let x = n(2, 9), y = n(2, 9), ans;
  if (op === '+') { x = n(6, 40); y = n(5, 40); ans = x + y; }
  if (op === '-') { x = n(20, 60); y = n(3, 19); ans = x - y; }
  if (op === '×') ans = x * y;
  if (op === '÷') { ans = x; x = x * y; }
  b.q = { s: `${x} ${op} ${y}`, ans };
}
function lob(W, e, tx, gy, time) {
  e.vx = (tx - e.x) / time; e.vy = (gy - e.h - e.y - GRAV * .6 * time * time / 2) / time;
}
function say(b, k) { b.sn = b.sn || {}; const n = b.sn[k] || 0; b.sn = { ...b.sn, [k]: n + 1 }; b.say = SAY[k][n % SAY[k].length]; b.sayN = 110; }
/* Végső boss. st: 0 = áll és fát dobál, 1 = túráztat, 2 = roham balra, 3 = visszatolat */
function stepTractor(W, b, p, wasBottom) {
  const hard = BOSS[4].hp - b.hp, L = W.lock[0], pc = p.x + p.w / 2, cx = b.x + 95, cy = b.gy - 115;
  if (b.sayN > 0) b.sayN--;
  if (b.age > 90) b.tm++;
  const log = (tx, time, o) => { const e = makeEnt('fa', cx, cy, { a: 1, life: 300, jump: 0, ...o }); lob(W, e, tx - 21, b.gy, time); W.ents.push(e); };
  if (b.st === 0) {
    if (b.tm > 0 && b.tm % (80 - hard * 4) === 0) {
      const n = b.n++;
      log(pc, 58, {});
      if (hard > 1) log(pc + (n % 2 ? 150 : -150), 66, {});
      if (hard > 4) log(pc - 40, 44, { jump: 1 });
      if (n % 2 === 0) say(b, 'fa');
      W.ev.push(['throw', cx, cy]);
    }
    if (hard > 5 && b.tm % 130 === 65) for (const q of [-190, 0, 190]) W.ents.push(makeEnt('fa', Math.max(L + 10, Math.min(L + 690, pc + q - 21)), -20, { a: 1, life: 300, jump: 0, vy: 1 }));
    if (b.tm > 330 - hard * 14) {
      b.st = 1; b.tm = 0; W.ev.push(['rev', b.x, b.y]);
      if (b.runs++ % 2 === 0) { say(b, 'bringa'); W.ents.push(makeEnt('bike', L + 8, b.gy, { a: 1, vx: 2.2, go: 2.2, trig: 99 })); } else say(b, 'roham');
    }
  } else if (b.st === 1) { if (b.tm > 60) { b.st = 2; b.tm = 0; W.ev.push(['rev', b.x, b.y]); } }
  else if (b.st === 2) { b.x -= 6 + hard * .25; if (b.x < L + 14) { b.x = L + 14; b.st = 3; b.tm = 0; W.ev.push(['crash', b.x, b.gy]); } }
  else if (b.tm > 25) { b.x += 4.5; if (b.x >= b.x0) { b.x = b.x0; b.st = 0; b.tm = 0; } }
  if (b.age % 165 === 0 && !W.ents.some(e => e.t === 'food'))
    W.ents.push(makeEnt('food', L + 40 + rnd(W) * 620, 0, { a: 1, kind: 'sor', life: 460 }));
  for (const e of W.ents) if (e.t === 'bike' && !e.rm && hit(e, b, 6)) { e.rm = 1; W.ev.push(['stomp', e.x + 20, e.y, 'bike']); }
  if (hit(p, b, 8)) {
    if (p.vy > 0 && wasBottom <= b.y + 20) { p.vy = -10.5; p.hj = 0; p.y = b.y - p.h; W.ev.push(['honk', b.x + 88, b.y]); }
    else hurt(W, 'traktor');
  }
}
function stepBoss(W, b, p, wasBottom) {
  if (!b.a) {
    if (p.x > b.ax + 2 * TS) {
      b.a = 1; b.hp = BOSS[b.k].hp; b.n = 0; b.age = 0; W.lock = [b.ax, b.ax + VW];
      W.ents.forEach(e => { if (['bike', 'audi', 'bora'].includes(e.t)) e.rm = 1; }); // a forgalom kint marad
      if (b.k === 1) newQuestion(W, b);
      if (b.k === 4) { b.st = b.tm = b.runs = 0; b.say = 'Sógor! Hol a söröm?!'; b.sayN = 90; W.ev.push(['rev', b.x, b.y]); }
      W.ev.push(['bossStart', b.x, b.y]);
    }
    return;
  }
  if (b.a === 2) { if (b.k === 4 && b.x < W.w * TS + 300) b.x += 4.5; return; } // hazamegy a traktorral
  b.age++; if (b.ouch > 0) b.ouch--;
  if (b.k === 4) return stepTractor(W, b, p, wasBottom);
  b.x = b.x0 + Math.sin(b.age / 50) * 34;
  b.y = b.y0 - Math.abs(Math.sin(b.age / 14)) * 10;
  if (b.age < 100) return;
  const sx = b.x, sy = b.y + 20, pc = p.x + p.w / 2, hard = BOSS[b.k].hp - b.hp;
  if (b.k === 1 && b.age % (78 - hard * 8) === 0) {
    const kind = b.n++ % 3;
    let txt = '+-×÷'[Math.floor(rnd(W) * 4)], ok = 0;
    if (kind === 1) { let d = 1 + Math.floor(rnd(W) * 9); txt = String(rnd(W) < .5 && b.q.ans > d ? b.q.ans - d : b.q.ans + d); }
    if (kind === 2) { txt = String(b.q.ans); ok = 1; }
    const e = makeEnt('num', sx, sy, { a: 1, txt, ok, life: ok ? 430 : 230, sym: kind === 0 });
    lob(W, e, ok ? W.lock[0] + 120 + rnd(W) * 420 : pc + (rnd(W) - .5) * 160, b.gy, 62);
    W.ents.push(e); W.ev.push(['throw', sx, sy]);
  }
  if (b.k === 2 && b.age % 85 === 0 && W.ents.filter(e => e.t === 'spider').length < 3) {
    const n = b.n++, x = n % 2 ? Math.max(W.lock[0] + 40, Math.min(W.lock[0] + 560, pc - 18 + (rnd(W) < .5 ? -170 : 170))) : b.x - 60;
    W.ents.push(makeEnt('spider', x, n % 2 ? 0 : b.y0 + 60, { a: 1, vx: n % 2 ? 0 : -2, sp: 1.6 + hard * .2, hop: n % 3 === 2, thread: n % 2 ? 200 : 0, trig: 99, go: 0 }));
    W.ev.push(['spider', x, 40]);
  }
  if (b.k === 3) {
    if (b.age % (105 - hard * 5) === 0) { // háromból csak egy megy Gyurira, a többi messzebb esik le
      const n = b.n++, e = makeEnt('spoon', sx - 20, sy + 20, { a: 1, life: 320, lob: n % 3 !== 2 });
      if (e.lob) {
        const lo = W.lock[0] + 40, hi = sx - 60; let x = lo + rnd(W) * (hi - lo);
        if (Math.abs(x - pc) < 170) { x = x < pc ? pc - 170 : pc + 170; if (x < lo) x = pc + 170; if (x > hi) x = pc - 170; }
        lob(W, e, x, b.gy, 80);
      } else { const dx = pc - e.x, dy = p.y + 26 - e.y, d = Math.hypot(dx, dy) || 1, v = 4.2 + hard * .2; e.vx = dx / d * v; e.vy = dy / d * v; }
      W.ents.push(e); W.ev.push(['throw', sx, sy]);
    }
    if (b.age % 150 === 0 && !W.ents.some(e => e.t === 'food'))
      W.ents.push(makeEnt('food', W.lock[0] + 60 + rnd(W) * 560, 0, { a: 1, kind: FOODS[hard], life: 480, vy: 2.2 }));
  }
}
function stepShot(W, e, p) {
  const b = W.ents.find(q => q.t === 'boss');
  if (!b || b.a !== 1 || --e.life < 0) { e.rm = 1; return; }
  if (e.t === 'food') {
    if (e.kind === 'sor') { e.vy = 2.6; moveY(W, e); }
    else if (e.y + e.h < b.gy) e.y += e.vy; else e.y = b.gy - e.h;
    if (hit(p, e, 0)) { e.rm = 1; W.ev.push(['food', e.x, e.y]); bossHit(W, b); }
    return;
  }
  e.x += e.vx; e.y += e.vy;
  if (e.t === 'num' || e.t === 'fa' || e.lob) e.vy += GRAV * .6;
  if (e.y + e.h >= b.gy) {
    if (e.t === 'fa' && e.jump-- > 0) { e.y = b.gy - e.h; e.vy = -6; return; }
    if (e.t === 'fa') W.ev.push(['wood', e.x + 21, b.gy]);
    if (e.t === 'spoon' || e.t === 'fa') { e.rm = 1; W.ev.push(['tick', e.x, b.gy]); return; }
    e.y = b.gy - e.h; e.vy = -Math.abs(e.vy) * .62; if (e.vy > -2.5) e.vy = -2.5;
    e.vx *= .85;
  }
  if (e.x < W.lock[0] || e.x + e.w > W.lock[1]) { if (e.ok) { e.vx = -e.vx; e.x = Math.max(W.lock[0], Math.min(W.lock[1] - e.w, e.x)); } else { e.rm = 1; return; } }
  if (hit(p, e, e.ok ? 0 : 5)) {
    e.rm = 1;
    if (e.ok) { W.ev.push(['good', e.x, e.y]); bossHit(W, b); }
    else if (e.t === 'spoon') hurt(W, 'fakanal');
    else if (e.t === 'fa') hurt(W, 'fa');
    else hurt(W, 'matek', e.sym ? null : `${b.q.s} = ${b.q.ans}, nem ${e.txt}.`);
  }
}
if (typeof module !== 'undefined') module.exports = { step, newWorld };
