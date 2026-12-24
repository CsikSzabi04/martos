/* Pályák. Építő: g=talaj, F=leomló talaj, G=szellem (áltat) talaj, hole=lyuk, beer=sörtó,
   p(dx,magasság,csempék), pipe=kuka, e(típus,dx,opciók). A dx mindig az utolsó szakasz elejétől számít.
   Csempék: ?=apró R=Túró Rudi P=pálinka E=Erős Pista b=biciklis doboz B=tégla X=kő H=láthatatlan ^=tüske o=apró */
function builder() {
  const cols = [], ents = [], late = [];
  let s = 0, T = 12;
  const push = (n, top, ch) => { s = cols.length; for (let i = 0; i < n; i++) { const c = Array(ROWS).fill('.'); for (let r = top; r < ROWS; r++) c[r] = ch; cols.push(c); } };
  const b = {
    g(n, h = 0) { T = 12 - h; push(n, T, '#'); return b; },
    F(n, h = 0) { T = 12 - h; push(n, T, 'F'); return b; },
    G(n, h = 0) { T = 12 - h; push(n, T, 'G'); return b; },
    hole(n) { push(n, ROWS, '.'); return b; },
    beer(n) { push(n, 13, '~'); return b; },
    p(dx, up, str) { [...str].forEach((ch, i) => ch !== '.' && late.push([s + dx + i, T - up, ch])); return b; },
    pipe(dx, h) { for (let i = 1; i <= h; i++) b.p(dx, i, 'TT'); return b; },
    e(t, dx, o = {}) {
      const car = { bike: -1.8, audi: -7, bora: -4.5 }[t];
      const e = makeEnt(t, (s + dx) * TS, (T - (o.up || 0)) * TS, { trig: { bike: 15, audi: 14, bora: 14, mos: 2, rekesz: 2, pop: 2.2 }[t] || 0, ...o });
      if (car) { e.go = o.v !== undefined ? o.v : car; if (o.sky) e.y = -60; }
      if (t === 'mos' || t === 'rekesz') e.y = -60;
      if (t === 'plat') { e.w = (o.w || 3) * TS; e.x0 = e.x; e.y0 = e.y; }
      if (t === 'bottle') { e.x += 9; e.y0 = 13 * TS; e.y = VH + 50; e.per = o.per || 130; e.pow = o.pow || 5.5; }
      ents.push(e); return b;
    },
    sign(dx, txt) { return b.e('sign', dx, { txt }); },
    check(dx = 2) { b.g(8); return b.e('check', dx); },
    boss(k) {
      b.g(30);
      if (k < 4) b.p(20, 4, 'XXXXX'); else b.e('plat', 4, { up: 3.6, w: 3 }).e('plat', 13, { up: 3.6, w: 3, rx: 1.5, sp: 70 });
      const e = makeEnt('boss', (s + 21.6) * TS, 8 * TS, { k, ax: (s + 1) * TS, gy: 12 * TS }); if (k === 4) { e.w = 176; e.h = 118; e.x = (s + 1) * TS + 760; e.y = 12 * TS - e.h; }
      e.x0 = e.x; e.y0 = e.y;
      ents.push(e); return b;
    },
    end(o = {}) { b.g(17 + Math.max(0, (o.runs || 0) * (o.far || 7 * TS) / TS - 5)); return b.e('goal', 8, o); },
    build() { late.forEach(([c, r, ch]) => { if (cols[c] && r >= 0) cols[c][r] = ch; }); return { grid: cols, ents }; },
  };
  return b;
}
const LEVELS = [];
const lv = (name, theme, fn) => LEVELS.push({ name, theme, make: () => { const b = builder(); fn(b); return b.build(); } });

lv('Faluvége', 'falu', b => {
  b.g(19).sign(4, 'Itt NINCS csapda.\nBecsszó!').p(9, 4, '?').p(13, 4, 'B?B').e('bike', 18);
  b.hole(3).p(1, 4, 'H');
  b.g(17).p(3, 4, '?b?').e('bike', 14).pipe(12, 2);
  b.G(2);
  b.g(10).sign(1, 'Jó, az előbb\nhazudtunk.').e('pop', 6).p(8, 4, 'R');
  b.beer(4).p(1, 4, 'oo');
  b.g(22).sign(2, 'Vigyázz: Gerzsó\nerre szokott jönni').e('audi', 20, { trig: 13 }).p(8, 4, 'B?B?B');
  b.check();
  b.g(3, 1).g(3, 2).g(3, 3);
  b.hole(4).e('mos', 6, { trig: 2 });
  b.g(16, 0).sign(4, 'Kidobós hétvége\na szomszédban').e('mos', 9, { trig: 2 }).e('bike', 15).e('bike', 19);
  b.F(8).p(2, 4, 'oooo');
  b.g(12).e('bora', 11, { trig: 11 }).p(3, 4, '?P?');
  b.beer(5).e('plat', 1, { up: 0, ry: 1 });
  b.g(12).e('pop', 4).e('bike', 10).sign(1, 'Mindjárt vége.\n(nem)');
  b.end({ runs: 1 });
});

lv('Balcsi, főszezon', 'balaton', b => {
  b.g(14).sign(4, 'Lángos: 4500 Ft\n(sajt nélkül)').p(8, 4, '?H?').e('bike', 13);
  b.beer(5).e('plat', 1, { rx: 1.2 });
  b.g(12).e('bike', 7).e('bike', 10).p(4, 4, 'B?B');
  b.beer(3).e('bottle', 1);
  b.g(4, 1); b.beer(3).e('bottle', 1, { ph: 60 });
  b.g(4, 2).p(1, 4, 'R');
  b.beer(9).e('plat', 1, { up: 0, w: 2, drop: 1 }).e('plat', 5, { up: 1, w: 2, drop: 1 });
  b.g(17).sign(1, 'Zimmer frei,\nparkolás tilos').e('bora', 9, { trig: -4, v: 5.5 }).e('bike', 15);
  b.G(1).g(2).G(2).g(7).e('pop', 4);
  b.check();
  b.beer(12).e('plat', 1, { w: 3, rx: 1 }).e('plat', 7, { w: 3, ry: 1.5, up: 1 }).e('bottle', 5, { ph: 30 });
  b.g(18).e('audi', 16).p(6, 4, '?E?').sign(2, 'Belépő a strandra:\n1 vese').e('rekesz', 12);
  b.F(4).p(1, 4, 'oo').g(3).F(5).p(1, 4, 'HoH');
  b.g(16).e('mos', 5).e('bike', 12).e('bike', 14).pipe(8, 3);
  b.beer(4).e('bottle', 1).e('bottle', 2, { ph: 65 });
  b.g(8).e('olasz', 5).sign(2, 'CÉL!!!');
  b.g(6).e('pop', 3);
  b.end({ runs: 1 });
});

lv('Általános iskola', 'iskola', b => {
  b.g(16).sign(4, 'Ma felelés lesz.\nMindenkiből.').p(8, 4, 'B?B?B').e('bike', 14);
  b.g(3, 1).g(3, 2).hole(3).g(3, 2).e('pop', 1).g(3, 1);
  b.g(18).p(3, 4, 'BBBBBBBB').p(5, 4, 'R').e('bike', 10).e('bike', 13).e('bike', 16).e('rekesz', 14);
  b.beer(4).p(1, 4, 'H');
  b.g(12).sign(1, 'A tüskéket\nPista bá hegyezte').p(5, 1, '^^').p(9, 4, '?');
  b.F(9).e('bottle', 4, { ph: 20 }).p(3, 4, 'ooo');
  b.check();
  b.g(20).e('audi', 18).e('audi', 21, { trig: 10 }).p(5, 4, 'P?').sign(2, 'Iskola előtt:\n30 (Gerzsónak 130)');
  b.G(2).g(4).hole(3).p(0, 4, 'HH');
  b.g(10).pipe(3, 2).e('pop', 6.5, { trig: 1.6 }).p(6, 4, 'R');
  b.beer(5).e('plat', 1, { ry: 1.2 });
  b.g(8).sign(2, 'MATEKTEREM\nvizsga →');
  b.boss(1);
  b.end();
});

lv('Kátyús 4-es főút', 'ut', b => {
  b.g(20).sign(3, 'Magyar Kátyú\nNonprofit Zrt.').e('bora', 18).p(8, 4, '?B?');
  b.hole(2).g(5).hole(3).p(1, 4, 'H').g(6).G(1).g(5).e('bike', 4);
  b.g(18).sign(1, 'Gyalog a 4-esen?\nBátor.').e('audi', 9, { trig: -4, v: 8 }).e('audi', 26, { trig: 14 }).p(6, 4, 'R').p(12, 4, '?');
  b.hole(4).e('plat', 0.5, { drop: 1 });
  b.g(16).e('bora', 7, { sky: 1, trig: 2, v: -3 }).e('bike', 14).p(2, 4, '??');
  b.F(5).g(3).p(1, 1, '^').F(5);
  b.check();
  b.g(24).e('audi', 14).e('audi', 20).e('bora', 28, { trig: 13 }).sign(2, 'Kövesd a távolságot!\nGerzsó nem fogja.').p(9, 4, 'E');
  b.beer(5).e('plat', 1, { rx: 1.3, w: 2 });
  b.g(3, 1).g(3, 2).hole(4).p(1, 4, 'H').g(4, 2).e('pop', 2);
  b.g(20).e('audi', 7, { sky: 1, trig: 3, v: 6 }).e('bora', 6, { trig: -5, v: 6 }).e('bike', 18).p(10, 4, 'b?b');
  b.G(3).g(6).e('mos', 3);
  b.beer(4).e('bottle', 1);
  b.g(9).e('olasz', 5);
  b.end({ runs: 2, far: 180 });
});

lv('3-as metró (pótló)', 'metro', b => {
  b.g(14).sign(4, 'A metró nem jár.\nA pótló sem.').p(8, 4, '?').e('bike', 12);
  b.g(18).p(0, 5, 'XXXXXXXXXXXXXXXXXX').e('pop', 4).e('bike', 10).e('bike', 15).e('pop', 13);
  b.hole(3).g(3).hole(3).p(1, 4, 'H').g(4).p(1, 4, 'R');
  b.beer(14).e('plat', 1, { w: 3, rx: 1.2 }).e('plat', 6, { w: 2, up: 1, ry: 1 }).e('plat', 10, { w: 3, rx: 1, ph: 60 }).e('bottle', 5);
  b.g(14).sign(2, 'Kérjük, vigyázzanak!\nKész. Ennyi.').e('audi', 13, { trig: 11 }).p(6, 4, 'B?B');
  b.G(2).g(2).G(2).g(3).F(6);
  b.check();
  b.g(20).p(2, 5, 'XXXXXXXXXXXXXXXX').e('bora', 18).e('pop', 7).e('pop', 12);
  b.g(3, 1).g(3, 2).g(3, 3).hole(4).g(3, 3).g(3, 1);
  b.g(16).e('rekesz', 4).e('rekesz', 7).e('mos', 10).e('bike', 15).sign(1, 'Ellenőr úr,\nvan bérletem!').p(12, 4, 'P');
  b.beer(5).p(1, 1, 'X').p(3, 2, 'X').e('bottle', 2);
  b.g(14).e('audi', 5, { trig: -4, v: 7 }).e('bike', 12);
  b.F(4).p(1, 4, 'HH').g(5).e('pop', 2);
  b.end({ runs: 1 });
});

lv('Nagymama padlása', 'padlas', b => {
  b.g(14).sign(4, 'Vigyázz, pókok!\n(később)').p(7, 4, 'B?RB').e('bike', 13);
  b.F(5).g(3).F(5).p(1, 4, 'ooo');
  b.g(12).e('rekesz', 3).e('rekesz', 6, { trig: 1 }).e('mos', 9).pipe(10, 2);
  b.hole(4).e('plat', .5, { drop: 1 });
  b.g(4, 1).g(4, 2).p(1, 1, '^').g(4, 3);
  b.hole(5).p(2, 4, 'H').e('plat', 1, { up: -1, ry: 1 });
  b.g(16).sign(2, 'Ki hoz fel\nA3-ast a padlásra?!').e('audi', 14).p(6, 4, '?b?');
  b.G(1).g(3).G(2).g(4).e('pop', 2);
  b.check();
  b.beer(12).e('plat', 1, { w: 2, ry: 1 }).e('plat', 5, { w: 2, ry: 1.3, ph: 90 }).e('plat', 9, { w: 2, ry: 1 }).e('bottle', 4, { ph: 40 });
  b.g(18).e('bike', 8).e('bike', 10).e('bike', 12).e('bora', 17, { trig: 11 }).p(4, 4, 'BBB').p(12, 4, 'E?');
  b.hole(3).g(2).hole(3).g(2).p(0, 4, 'H').hole(3);
  b.g(12).p(4, 1, '^^').e('mos', 8).p(9, 4, 'R');
  b.g(6).sign(2, 'Okoskodó zóna\n→');
  b.boss(2);
  b.end();
});

lv('Budapest, belváros', 'varos', b => {
  b.g(18).sign(4, 'Bringasáv.\nMindenhol.').e('bike', 10).e('bike', 13).e('bike', 16).e('bike', 20).p(8, 4, '?R?');
  b.hole(4).g(4, 2).p(1, 1, '^').hole(4).g(4, 3).e('pop', 2);
  b.g(16).e('audi', 5, { sky: 1, trig: 2.5, v: 0 }).e('bora', 14).p(8, 4, 'B?B');
  b.beer(6).e('plat', 1, { rx: 1.5, w: 2 }).e('bottle', 3, { ph: 50 });
  b.g(14).sign(1, 'A Duna idén\nsörrel folyik').e('mos', 5).e('mos', 9, { trig: 1.5 }).e('bike', 13);
  b.F(3).G(1).F(3).g(4).e('pop', 1);
  b.check();
  b.g(22).e('audi', 7, { trig: -5, v: 8 }).e('audi', 24, { trig: 15 }).e('bora', 21, { trig: 12 }).p(7, 4, '?P?').p(14, 4, 'E');
  b.beer(15).e('plat', 1, { w: 2, ry: 1 }).e('plat', 5, { w: 2, drop: 1, up: 1 }).e('plat', 9, { w: 3, rx: 1.4, up: 1 }).e('bottle', 4).e('bottle', 8, { ph: 70 });
  b.g(5, 1).e('pop', 3).g(4, 2).hole(3).p(1, 4, 'H').g(4, 2);
  b.g(18).e('bike', 6, { v: -2.6 }).e('bike', 11, { v: -2.6 }).e('rekesz', 8).e('rekesz', 12).sign(2, 'Parkolás: 600 Ft/óra\nPetyának ingyen').p(14, 4, 'bb');
  b.G(3).g(5).e('olasz', 3);
  b.g(6).e('pop', 3);
  b.end({ runs: 2 });
});

lv('Sörfesztivál', 'feszt', b => {
  b.g(12).sign(4, 'Itt minden sör.\nA padló is.').p(8, 4, 'R');
  b.beer(4).e('bottle', 1).g(3).beer(4).e('bottle', 2, { ph: 50 }).g(3).p(1, 1, '^').beer(4).p(1, 4, 'H');
  b.g(14).e('bike', 8).e('bike', 12).e('rekesz', 5).p(4, 4, '?P?');
  b.beer(18).e('plat', 1, { w: 3, rx: 1 }).e('plat', 6, { w: 2, ry: 1.4, up: 1 }).e('plat', 10, { w: 2, drop: 1, up: 1 }).e('plat', 14, { w: 3, rx: 1, ph: 90 }).e('bottle', 5).e('bottle', 9, { ph: 40 }).e('bottle', 13, { ph: 80 });
  b.g(16).e('bora', 14).e('pop', 5).sign(2, 'Petya a sofőr.\nMindenki gyalogol.').p(8, 4, 'B?B');
  b.F(4).beer(2).F(4);
  b.check();
  b.beer(5).p(1, 1, 'X').p(3, 1, 'X').e('bottle', 2);
  b.g(16).e('audi', 14).e('audi', 18).e('mos', 6).p(5, 4, '??').p(10, 4, 'R');
  b.beer(5).p(2, 0, 'X').e('bottle', 1, { ph: 30 }).e('bottle', 3, { ph: 95 });
  b.g(4, 1).beer(3).g(4, 2).e('pop', 2).beer(4).g(4, 2);
  b.G(2).g(12).e('bike', 6).e('bike', 9).e('bora', 5, { trig: -4, v: 6 }).e('rekesz', 8).sign(1, 'Mosdó: →\n(3 óra sor)');
  b.beer(12).e('plat', 1, { w: 2, rx: 1.2 }).e('plat', 6, { w: 2, ry: 1.2, up: 1 }).e('plat', 9.5, { w: 2, drop: 1 }).e('bottle', 4, { ph: 20 });
  b.g(6).e('pop', 3);
  b.end({ runs: 1 });
});

lv('A konyha', 'konyha', b => {
  b.g(16).sign(4, 'Vacsora: nincs.\nOk: te.').p(8, 4, 'B?R?B').e('bike', 14);
  b.g(3, 1).g(3, 2).p(1, 1, '^').g(3, 3).hole(4).p(1, 4, 'H').g(4, 2).e('pop', 2);
  b.g(14).e('mos', 4).e('mos', 7, { trig: 1.5 }).e('mos', 10).p(5, 4, '?').e('bike', 13);
  b.beer(8).e('plat', 1, { w: 2, ry: 1.2 }).e('plat', 5, { w: 2, ry: 1.2, ph: 95 }).e('bottle', 4);
  b.g(18).e('audi', 16).e('bora', 21, { trig: 13 }).sign(2, 'Gerzsó és Petya\nvacsorára jött').p(9, 4, 'E?');
  b.F(6).p(2, 1, '^').g(3).G(1).g(4).e('pop', 2.5);
  b.check();
  b.beer(5).p(2, 1, 'X').e('bottle', 1, { ph: 40 });
  b.g(16).p(2, 5, 'XXXXXXXXXXXX').e('pop', 5).e('bike', 10).e('bike', 14).p(14, 4, 'P');
  b.hole(4).e('plat', .5, { drop: 1 }).g(3, 1).hole(4).p(1, 4, 'HH').g(4, 1);
  b.g(14).e('rekesz', 3).e('audi', 7, { sky: 1, trig: 3, v: -4 }).e('bike', 12).p(9, 4, 'R');
  b.g(8).sign(2, 'Hallom, hogy\nmegjöttél!!!');
  b.boss(3);
  b.end();
});

lv('Hazafelé a kocsmából', 'gyar', b => {
  b.g(18).sign(4, 'Utolsó pálya.\nSzép volt. Hazudok.').e('audi', 16).e('bora', 21).p(8, 4, '?R?');
  b.G(2).g(3).p(1, 1, '^').hole(4).p(1, 4, 'H').g(4).e('pop', 2);
  b.beer(14).e('plat', 1, { w: 2, rx: 1 }).e('plat', 5, { w: 2, ry: 1.4, up: 1 }).e('plat', 9, { w: 2, drop: 1, up: 1 }).e('plat', 11.5, { w: 2, drop: 1 }).e('bottle', 4).e('bottle', 8, { ph: 60 });
  b.g(18).e('audi', 6, { trig: -4, v: 8 }).e('mos', 8).e('bike', 14).e('bike', 17).e('bora', 12, { sky: 1, trig: 2, v: 0 }).p(5, 4, 'P');
  b.F(4).G(1).F(4).g(4).e('rekesz', 2);
  b.g(4, 1).g(4, 2).e('pop', 1).g(4, 3).hole(5).g(4, 3).p(1, 1, '^').g(3, 1);
  b.check();
  b.g(24).e('audi', 10).e('audi', 14).e('bora', 20).e('audi', 28, { trig: 13 }).p(6, 4, 'R').p(12, 4, 'E').sign(2, 'Csúcsforgalom');
  b.beer(5).p(1, 1, 'X').p(3, 2, 'X').e('bottle', 2);
  b.g(10).e('olasz', 7).sign(2, 'Itt a vége,\nfuss el véle').p(5, 4, 'H');
  b.g(12).e('audi', 5, { sky: 1, trig: 2, v: -5 }).e('pop', 9);
  b.beer(16).e('plat', 1, { w: 2, drop: 1 }).e('plat', 5, { w: 2, ry: 1.3, up: 1 }).e('plat', 9, { w: 2, rx: 1.2, up: 1 }).e('plat', 13, { w: 2, drop: 1 }).e('bottle', 4, { ph: 20 }).e('bottle', 8, { ph: 70 }).e('bottle', 12);
  b.g(20).e('bora', 5, { trig: -4, v: 6 }).e('audi', 20, { trig: 14 }).e('mos', 10).e('bike', 16).p(9, 4, 'b?b');
  b.G(2).g(6).e('pop', 2).e('pop', 4);
  b.check(1); b.sign(6, 'Itt valaki\nfát hasogat…');
  b.boss(4);
  b.end({ runs: 3, far: 200 });
});
