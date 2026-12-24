/* Végigjátssza a pályákat (nyalábkereséssel), így kiderül, ha valamelyik teljesíthetetlen.
   Futtatás: node tools/bot.js [pálya száma] */
const fs = require('fs'), vm = require('vm'), path = require('path');
const js = f => fs.readFileSync(path.join(__dirname, '../js', f), 'utf8');
const { LEVELS, newWorld, step, TS } = vm.runInThisContext(`(()=>{const module=undefined;${js('engine.js')};${js('levels.js')};return{LEVELS,newWorld,step,TS}})()`);
const clone = W => ({ ...W, p: { ...W.p }, grid: W.grid.map(c => c.slice()), ents: W.ents.map(e => ({ ...e })), fall: W.fall.map(f => ({ ...f })), ev: [] });
const ACT = [{ r: 1 }, { r: 1, j: 1 }, {}, { l: 1 }, { l: 1, j: 1 }, { j: 1 }].map(a => ({ l: 0, r: 0, j: 0, ...a }));
function score(W) {
  const b = W.ents.find(e => e.t === 'boss');
  let s = W.p.x + (W.p.sh ? 60 : 0) + (W.win ? 1e6 : 0);
  if (b && b.a === 1) {
    s = b.ax + 300 + ({ 1: 3, 2: 6, 3: 4, 4: 8 }[b.k] - b.hp) * 3000;
    const g = W.ents.filter(e => e.ok || e.t === 'food' || e.t === 'spider');
    if (g.length) s -= Math.min(...g.map(e => Math.abs(e.x - W.p.x) + Math.abs(e.y - W.p.y) * .3)); else s -= Math.abs(W.p.x - b.ax - 250);
  } else if (b && b.a === 2) s += 30000;
  return s;
}
function solve(li, cp, BW = 140, F = 8) {
  let beam = [newWorld(li, cp)], best = 0, stale = 0;
  for (let n = 1; n < 1400; n++) {
    const m = new Map();
    for (const W of beam) for (const a of ACT) {
      const w = clone(W);
      for (let i = 0; i < F && !w.dead && !w.win; i++) step(w, a);
      if (w.win) return { ok: 1, sec: (w.t / 60).toFixed(0), len: w.w };
      if (w.dead) continue;
      w.sc = score(w);
      const k = [w.p.x / 14 | 0, w.p.y / 22 | 0, Math.sign(w.p.vy), w.p.vx / 2.5 | 0, w.p.pj].join();
      if (!m.has(k) || m.get(k).sc < w.sc) m.set(k, w);
    }
    if (!m.size) return { ok: 0, why: 'mindenki meghalt', col: best / TS | 0 };
    beam = [...m.values()].sort((a, b) => b.sc - a.sc);
    beam = beam.slice(0, BW * .75).concat(beam.slice(BW * .75).filter((_, i, A) => i % Math.max(1, A.length / (BW * .25) | 0) === 0));
    const x = beam[0].sc; if (x > best + 5) { best = x; stale = 0; } else if (++stale > 110) return { ok: 0, why: 'elakadt', col: beam[0].p.x / TS | 0 };
  }
  return { ok: 0, why: 'idő', col: best / TS | 0 };
}
const { Worker, isMainThread, parentPort } = require('worker_threads');
if (isMainThread) {
  const only = +process.argv[2] || 0, jobs = [], out = [], t0 = Date.now();
  LEVELS.forEach((_, i) => { if (!only || only === i + 1) for (let cp = 0; cp <= LEVELS[i].make().ents.filter(e => e.t === 'check').length; cp++) jobs.push([i, cp]); });
  const total = jobs.length, n = Math.min(total, Math.max(1, require('os').cpus().length - 2));
  for (let k = 0; k < n; k++) {
    const w = new Worker(__filename), next = () => (jobs.length ? w.postMessage(jobs.shift()) : w.terminate());
    w.on('message', m => {
      out.push(m); next();
      if (out.length === total) {
        out.sort((a, b) => a.i - b.i || a.cp - b.cp).forEach(o => console.log(`${o.i + 1}. ${LEVELS[o.i].name}${o.cp ? ` (${o.cp}. lángosostól)` : ''}: ${o.r.ok ? `OK, ${o.r.sec} mp, ${o.r.len} csempe` : `NEM MEGY: ${o.r.why}, ${o.r.col}. oszlop`} [${o.ms} ms]`));
        console.log(`Kész ${((Date.now() - t0) / 1000).toFixed(0)} mp alatt.`);
        process.exitCode = out.every(o => o.r.ok) ? 0 : 1;
      }
    });
    next();
  }
} else parentPort.on('message', ([i, cp]) => { const t = Date.now(); const r = solve(i, cp); parentPort.postMessage({ i, cp, r, ms: Date.now() - t }); });
