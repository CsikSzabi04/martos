/* Játékmenet, hang, felület */
const $ = id => document.getElementById(id), pick = a => a[Math.floor(Math.random() * a.length)];
const MSG = { // [felirat, alcímek]
  audi: [['Gerzsó megölt'], ['Fekete A3, 1.9 PDTDI, három ajtó, nulla index.', 'Gerzsó azt mondja, te jöttél szembe.', 'Nem állt meg. Nem is szokott.']],
  bora: [['Petya megölt'], ['1.9 TDI. Az egész utca hallotta, csak te nem.', '„Bocsi, a nyomatékot nem lehet megállítani.”', 'Legalább keveset fogyasztott közben.']],
  bike: [['Elütött egy bicikli'], ['Még csak nem is csengetett.', 'Bringás sem volt rajta.', 'Egy BICIKLI, Gyuri.']],
  spider: [['Megcsípett egy pók'], ['Ő jobban tudta.', 'Rá kellett volna ugrani.']],
  sor: [['Belefulladtál a Soproniba'], ['Van rosszabb halál is.', 'Legalább hideg volt.', 'Az utolsó szavai: „még egyet”.']],
  uveg: [['Leütött egy sörösüveg'], ['Visszaváltható lett volna. 50 forint.', 'Ezt is a sör tette.']],
  godor: [['Lezuhantál'], ['Magyar kátyú. Átlagos méret.', 'A gravitáció Magyarországon is működik.', 'Az önkormányzat már tud róla. 2009 óta.']],
  tuske: [['Tüskébe léptél'], ['Ki volt írva. Vagy nem.', 'Tetanuszoltás?', 'Hát ez hegyes.']],
  mos: [['Rád esett egy mosógép'], ['A negyedikről. Centrifugált.', 'Lomtalanítás van, nézz föl!']],
  rekesz: [['Agyoncsapott egy rekesz sör'], ['Szép halál.', 'Pedig ezt akartad, nem?']],
  olasz: [['Ez az OLASZ zászló volt'], ['Függőleges csíkok, Gyuri. FÜGGŐLEGES.']],
  matek: [['A matek győzött'], ['Pedig ez alsó tagozatos anyag.']],
  fa: [['Szabolcs megölt'], ['Fejbe dobott egy hasított fával. Legalább száraz volt.', 'Nyesze. Megmondta előre.', 'Ezzel már be lehet gyújtani.']],
  traktor: [['Szabolcs megölt'], ['MTZ-50. Ötven lóerő, nulla bocsánat.', 'Átment rajtad. Észre sem vette.', 'Bicikli? Audi? A traktor erősebb.']],
  fakanal: [['Eltalált a fakanál'], ['Főzz magadra!', 'Zseniális pontosság, 30 év gyakorlat.']],
};
const TOAST = {
  rudi: 'Túró Rudi! Egy ütést kibírsz.', palinka: 'Pálinka! Minden fordítva megy…', pista: 'Erős Pista! ÉG A SZÁD, FUSS!',
  check: 'Lángosos! Innen folytatod.', flagrun: 'A zászló meggondolta magát.', hidden: 'Upsz. Láthatatlan doboz.', shield: 'A Túró Rudi megmentett!',
};
let save = { max: 0, deaths: 0, snd: 0 };
try { Object.assign(save, JSON.parse(localStorage.getItem('gyuri-rage') || '{}')); } catch { /* privát mód */ }
const store = () => { try { localStorage.setItem('gyuri-rage', JSON.stringify(save)); } catch { /* privát mód */ } };
const QS = new URLSearchParams(location.search), ALL = QS.has('mind'), BOSSTEST = [0, 3, 6, 9, 10][QS.get('boss')] || 0; // ?boss=4: a Start egyből a boss előtti lángososhoz visz

let W = newWorld(0), mode = 'menu', li = 0, lives = 2, lvDeaths = 0, time = 0, fx = [], toast = null, shake = 0, deadT = 0, deadY = 0, talk = 0, tick = 0;
const key = { l: 0, r: 0, j: 0 };

/* ---------- hang ---------- */
let ac, mus = 0, nextT = 0, noteI = 0;
// Halálhang. WebAudióval szól, mert az iPad/iPhone csak gombnyomásra engedne sima <audio>-t indítani; helyi fájlként megnyitva marad az <audio>.
const cry = new Audio('assets/halal.mp3'); cry.preload = 'auto';
let cryBuf = null, crySrc = null, cryLeft = 0, cryPlays = 0;
function playCry() {
  const n = ++cryPlays, done = () => { if (n === cryPlays && cryLeft > 0 && --cryLeft > 0) playCry(); };
  if (ac && ac.state === 'running' && cryBuf) {
    crySrc = ac.createBufferSource(); crySrc.buffer = cryBuf; crySrc.connect(ac.destination); crySrc.onended = done; crySrc.start();
  } else {
    crySrc = null; cry.onended = done; cry.currentTime = 0; cry.play().catch(() => {});
    setTimeout(done, (cry.duration || .65) * 1000 + 350); // ha a böngésző nem szól, hogy vége, akkor is jöjjön a következő
  }
}
function startCry() { if (save.snd === 2) return; stopCry(); cryLeft = 3; playCry(); }
function stopCry() { cryLeft = 0; const s = crySrc; crySrc = null; if (s) s.stop(); if (!cry.paused) cry.pause(); }
function initAudio() {
  if (!ac) {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* régi Safari */ } // néma módban is szóljon
    ac = new C();
    if (location.protocol !== 'file:') fetch('assets/halal.mp3').then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).then(b => { cryBuf = b; }).catch(() => {});
  }
  if (ac.state !== 'running') ac.resume().catch(() => {});
}
// iPaden appváltás után a hang megáll: a következő érintés visszahozza
for (const n of ['pointerup', 'touchend']) addEventListener(n, () => { if (ac && ac.state !== 'running') initAudio(); });
function tone(f, d = .1, type = 'square', to = f, v = .06, at = 0) {
  if (!ac || save.snd === 2) return;
  const o = ac.createOscillator(), a = ac.createGain(), t = Math.max(ac.currentTime, at);
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + d);
  a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a).connect(ac.destination); o.start(t); o.stop(t + d + .02);
}
// Boci, boci tarka (népdal): [félhang, hossz nyolcadban]
const BOCI = [[0, 1], [4, 1], [0, 1], [4, 1], [7, 2], [7, 2], [0, 1], [4, 1], [0, 1], [4, 1], [7, 2], [7, 2], [12, 1], [11, 1], [9, 1], [7, 1], [5, 2], [9, 2], [7, 1], [5, 1], [4, 1], [2, 1], [0, 2], [0, 2]];
function music() {
  if (!ac || !mus || save.snd || hold || document.hidden) return;
  if (nextT < ac.currentTime) nextT = ac.currentTime + .05;
  while (nextT < ac.currentTime + .25) {
    const n = BOCI[noteI % BOCI.length], round = Math.floor(noteI / BOCI.length) % 4, boss = !!W.lock;
    const u = boss ? .13 : .2 - li * .004, f = 262 * 2 ** ((n[0] + [0, 5, 0, -3][round] + (li % 3)) / 12), d = n[1] * u;
    tone(f, d * .9, round === 2 ? 'triangle' : 'square', f, round === 2 ? .06 : .022, nextT);
    tone(f / (noteI % 2 ? 2 : 4), d * .7, 'triangle', f / 4, .05, nextT);
    nextT += d; noteI++;
  }
}
setInterval(music, 90);
const SFX = {
  jump: () => tone(300, .16, 'square', 620, .04), coin: () => { tone(990, .07); tone(1320, .2, 'square', 1320, .05, ac ? ac.currentTime + .07 : 0); },
  break: () => tone(160, .12, 'sawtooth', 60), bump: () => tone(130, .08, 'square', 90), hidden: () => tone(130, .2, 'square', 60),
  stomp: () => tone(420, .14, 'square', 90), honk: () => { tone(440, .25, 'sawtooth', 440, .05); tone(554, .25, 'sawtooth', 554, .05); },
  audi: () => { tone(90, .7, 'sawtooth', 260, .06); }, bora: () => { tone(55, .9, 'sawtooth', 130, .08); }, bell: () => { tone(1800, .15, 'sine', 1800, .06); tone(1800, .2, 'sine', 1700, .06, ac ? ac.currentTime + .17 : 0); },
  pop: () => tone(900, .08, 'sawtooth', 300), whistle: () => tone(1500, .5, 'sine', 400, .05), crash: () => tone(120, .3, 'sawtooth', 30, .1), thud: () => tone(80, .2, 'square', 30, .08),
  item: () => tone(330, .3, 'triangle', 880, .08), rudi: () => tone(520, .3, 'triangle', 1040, .1), palinka: () => tone(700, .6, 'sine', 150, .1), pista: () => tone(200, .5, 'sawtooth', 1400, .06),
  check: () => [523, 659, 784].forEach((f, i) => tone(f, .16, 'square', f, .05, ac ? ac.currentTime + i * .1 : 0)), shield: () => tone(300, .3, 'triangle', 100, .1),
  throw: () => tone(500, .08, 'triangle', 250, .05), good: () => tone(660, .25, 'square', 1320, .05), food: () => tone(660, .25, 'square', 1320, .05), flagrun: () => tone(400, .4, 'square', 1500, .04), spider: () => tone(200, .2, 'sawtooth', 320, .04),
  win: () => [523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, .18, 'square', f, .05, ac ? ac.currentTime + i * .12 : 0)),
  rev: () => { tone(42, 1.1, 'sawtooth', 120, .1); tone(63, 1.1, 'square', 170, .04); }, wood: () => tone(210, .07, 'square', 90, .05), bossStart: () => tone(110, .5, 'sawtooth', 55, .07),
  bossWin: () => [392, 523, 659, 784].forEach((f, i) => tone(f, .2, 'square', f, .06, ac ? ac.currentTime + i * .12 : 0)),
};

/* ---------- állapotok ---------- */
function show(id) { for (const s of ['menu', 'dead', 'win']) $(s).hidden = s !== id; $('touch').classList.toggle('show', !id); $('bMenu').hidden = id === 'menu'; $('bRe').hidden = !!id; if (id) dropFingers(); labels(); }
/* Folytatás: a teljes állás (W sima adat) elmentődik menübe lépéskor és az oldal elhagyásakor is */
let sess = null, hold = 0; // hold: ennyi képkockáig áll még a játék folytatáskor
try { sess = JSON.parse(localStorage.getItem('gyuri-folytatas') || 'null'); if (sess && sess.v === 1) { delete sess.W; sess.cp = 0; sess.v = 2; } if (sess && (sess.v !== 2 || !LEVELS[sess.li])) sess = null; } catch { sess = null; }
function saveSess() {
  const s = { v: 2, li, lives, lvDeaths, time };
  if (mode === 'play') s.W = W;
  else if (mode === 'dead') s.cp = W.cp;
  else if (mode === 'win') { s.li++; s.lvDeaths = s.time = 0; }
  else return;
  const js = LEVELS[s.li] ? JSON.stringify(s) : 'null';
  sess = JSON.parse(js);
  try { localStorage.setItem('gyuri-folytatas', js); } catch { /* privát mód */ }
}
function resume() {
  const s = sess; if (!s) return;
  ({ lives, lvDeaths, time } = s);
  if (!s.W) return start(s.li, s.cp);
  initAudio(); stopCry(); li = s.li; W = JSON.parse(JSON.stringify(s.W));
  fx = []; toast = null; talk = 0; hold = 90; mode = 'play'; mus = 1; show(null);
  if (document.activeElement) document.activeElement.blur();
}
const W0 = n => LEVELS[n].make().ents.filter(e => e.t === 'check').length; // az utolsó lángosos sorszáma
function start(n, cp) {
  initAudio(); stopCry(); hold = 0; li = n; if (!cp) { lvDeaths = cp === 0 ? lvDeaths : 0; }
  W = newWorld(n, cp || 0, 1 + Math.floor(Math.random() * 1e9)); if (!cp) time = 0;
  fx = []; toast = cp === undefined ? { s: `${n + 1}. pálya: ${LEVELS[n].name}`, n: 150 } : null; talk = 0; mode = 'play'; mus = 1; show(null);
  if (document.activeElement) document.activeElement.blur();
}
const restart = () => start(li, W.cp);
function menu() {
  saveSess(); stopCry(); mus = 0; mode = 'menu'; show('menu');
  $('lv').replaceChildren(...LEVELS.map((L, i) => {
    const b = document.createElement('button'), n = document.createElement('b'), open = ALL || i <= save.max;
    n.textContent = `${i + 1}.`; b.append(n, open ? ` ${L.name}` : ' 🔒 majd ha megérdemled'); b.disabled = !open; b.onclick = () => { lives = 2; start(i); }; return b;
  }));
  $('bCont').hidden = $('cInfo').hidden = !sess;
  if (sess) $('cInfo').textContent = `${sess.li + 1}. ${LEVELS[sess.li].name}${sess.W ? ' · pontosan onnan' : sess.cp ? ' · a lángosostól' : ' · a pálya elejétől'} · Élet: ${sess.lives}`;
  $('bStart').textContent = sess ? 'Új játék elölről' : 'Felkészültem a szívásra'; $('bStart').classList.toggle('alt', !!sess);
  $('stat').textContent = save.deaths ? `Eddigi halálaid száma: ${save.deaths}. Szép munka.` : '';
}
function onDie() {
  const d = W.dead, m = MSG[d.cause];
  mode = 'dead'; mus = 0; deadT = 0; deadY = W.p.y; shake = 14; lives--; lvDeaths++; save.deaths++; store(); startCry();
  $('dMsg').textContent = pick(m[0]); $('dSub').textContent = d.extra || pick(m[1]);
  $('dLife').textContent = `Élet: ${lives}${lives < 0 ? ' (igen, mínusz)' : ''}`;
  show('dead');
}
function onWin() {
  mode = 'win'; mus = 0; const last = li === LEVELS.length - 1;
  save.max = Math.max(save.max, Math.min(li + 1, LEVELS.length - 1)); store();
  $('wMsg').textContent = last ? 'HAZAÉRTÉL!' : pick(['Ezt meg hogy?', 'Megcsináltad!', 'Na végre!', 'Véletlen volt.']);
  $('wSub').textContent = last ? `Összes halál: ${save.deaths}.\nMegittad a sógor sörét, és a család is büszke rád. A vacsorát viszont már megették.` : `${LEVELS[li].name} kész: ${(time / 60).toFixed(1)} mp, ${lvDeaths} halál, ${W.coins * 20} Ft.\n${pick(['A következő könnyebb. (Nem.)', 'Gerzsó már melegíti a motort.', 'Petya tankol. Aztán jön.', 'Ennyi pénzből egy fél lángos kijön.'])}`;
  show('win');
}
const next = () => (li === LEVELS.length - 1 ? menu() : start(li + 1));
function setSnd(n) { save.snd = n; store(); $('bSnd').textContent = ['🔊 Hang', '🎵 Zene ki', '🔇 Néma'][n]; if (n === 2) stopCry(); }

/* ---------- irányítás ---------- */
const KEYS = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'j', KeyW: 'j', Space: 'j' };
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (touchUI) setTouch(false);
  const onBtn = document.activeElement && document.activeElement.tagName === 'BUTTON';
  if (e.code === 'KeyM' && !e.repeat) return setSnd((save.snd + 1) % 3);
  if (e.code === 'Escape' && mode !== 'menu') return menu();
  if (mode === 'menu') { if (sess ? e.code === 'Escape' || (e.code === 'Enter' && !onBtn) : e.code === 'Enter' && !onBtn) { if (!e.repeat) sess ? resume() : $('bStart').onclick(); } return; }
  if (KEYS[e.code]) { e.preventDefault(); key[KEYS[e.code]] = 1; }
  if (e.repeat) return;
  const go = e.code === 'Enter' || e.code === 'Space';
  if (mode === 'win') { if (go) { e.preventDefault(); next(); } }
  else if (e.code === 'KeyR' || (mode === 'dead' && (e.code === 'Enter' || (e.code === 'Space' && deadT > 25)))) { e.preventDefault(); restart(); key.j = 0; }
});
addEventListener('keyup', e => { if (KEYS[e.code]) key[KEYS[e.code]] = 0; });
addEventListener('blur', () => { key.l = key.r = key.j = 0; });
/* Érintőgombok. A böngésző nem árulja el, van-e billentyűzet, ezért a használatból derül ki:
   érintős eszközön eleve látszanak, az első billentyűre eltűnnek, érintésre visszajönnek. */
let touchUI = false;
const fingers = new Map(), pads = [...document.querySelectorAll('#touch button')];
function setTouch(v) {
  if (v !== touchUI) { touchUI = v; document.body.classList.toggle('touch', v); if (!v) dropFingers(); size(); }
  labels();
}
function labels() {
  $('bAgain').textContent = touchUI ? '↻ Újra' : 'Újra (R)';
  $('bNext').textContent = li === LEVELS.length - 1 ? 'Vissza a menübe' : touchUI ? 'Következő pálya' : 'Következő pálya (Enter)';
}
function syncPads() { const on = [...fingers.values()]; for (const b of pads) { const v = on.includes(b.dataset.k); key[b.dataset.k] = v ? 1 : 0; b.classList.toggle('on', v); } }
function dropFingers() { if (fingers.size) { fingers.clear(); syncPads(); } }
function padAt(x, y) { const m = 26, b = pads.find(q => { const r = q.getBoundingClientRect(); return r.width && x > r.left - m && x < r.right + m && y > r.top - m && y < r.bottom + m; }); return b && b.dataset.k; }
const side = x => (x < (pads[0].getBoundingClientRect().right + pads[1].getBoundingClientRect().left) / 2 ? 'l' : 'r');
addEventListener('pointerdown', e => {
  if (e.pointerType !== 'mouse') setTouch(true);
  if (!touchUI || mode !== 'play' || e.target.closest('#top')) return;
  const k = padAt(e.clientX, e.clientY); if (!k) return;
  e.preventDefault(); fingers.set(e.pointerId, k === 'j' ? k : side(e.clientX)); syncPads();
});
addEventListener('pointermove', e => { // az ujj átcsúsztatható a két nyíl között
  const k = fingers.get(e.pointerId); if (!k || k === 'j') return;
  const n = side(e.clientX); if (n !== k) { fingers.set(e.pointerId, n); syncPads(); }
});
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (fingers.delete(e.pointerId)) syncPads(); });
// Safari: ne nagyítson, ne jelöljön ki, ne görgessen játék közben
document.addEventListener('touchstart', e => { if (mode === 'play' && !e.target.closest('#top')) e.preventDefault(); }, { passive: false });
for (const n of ['gesturestart', 'dblclick']) document.addEventListener(n, e => e.preventDefault());
document.addEventListener('visibilitychange', () => { if (document.hidden) { saveSess(); dropFingers(); stopCry(); if (mode === 'play') hold = 90; } });
addEventListener('pagehide', saveSess);
addEventListener('contextmenu', e => e.preventDefault());
$('bStart').onclick = () => { lives = 2; if (BOSSTEST) return start(BOSSTEST - 1, W0(BOSSTEST - 1)); start(sess || ALL ? 0 : save.max); };
$('bCont').onclick = resume;
$('bAgain').onclick = $('bRe').onclick = restart; $('bNext').onclick = next; $('bMenu').onclick = menu;
$('bSnd').onclick = e => { initAudio(); setSnd((save.snd + 1) % 3); e.currentTarget.blur(); };

/* ---------- képkocka ---------- */
function burst(x, y, n, c, v = 5) { for (let i = 0; i < n; i++) fx.push({ x, y, vx: (Math.random() - .5) * v * 2, vy: -Math.random() * v - 2, n: 45, c: pick(c), s: 4 + Math.random() * 6 }); }
function events() {
  for (const [n, x, y] of W.ev) {
    if (SFX[n]) SFX[n]();
    if (TOAST[n]) toast = { s: TOAST[n], n: 110 };
    if (n === 'break') burst(x + 18, y + 18, 8, ['#c2573a', '#7d2f1e']);
    if (n === 'coin') fx.push({ x, y, vx: 0, vy: -2, n: 35, txt: '+20 Ft', c: '#ffe14d' });
    if (n === 'stomp') { burst(x, y + 15, 9, ['#e0312b', '#222', '#888']); fx.push({ x, y, vx: 0, vy: -1.6, n: 40, txt: pick(['Csing-csing!', 'Reccs!', 'Nesze!']), c: '#fff' }); }
    if (n === 'honk') fx.push({ x, y, vx: 0, vy: -1.6, n: 40, txt: pick(['DUDAA!', 'A TETŐM!!', 'Hé! Most políroztam!']), c: '#fff' });
    if (n === 'crash') { burst(x, y, 14, ['#eee', '#8fc7e8', '#888', '#c62a1f']); shake = 8; }
    if (n === 'thud') shake = 6;
    if (n === 'rev') shake = 10;
    if (n === 'wood') burst(x, y - 6, 5, ['#e3b878', '#a8713c'], 3);
    if (n === 'splash') burst(x, y, 12, ['#ffc72e', '#fff8e0']);
    if (n === 'fallTile') fx.push({ x: x + 18, y: y + 18, vx: 0, vy: 1, n: 60, c: THEMES[LEVELS[li].theme].body, s: 34, sq: 1 });
    if (n === 'bossHit') { shake = 6; burst(x + 30, y, 10, ['#ffd23f', '#fff']); }
    if (n === 'die') { if (W.dead.cause === 'sor') burst(x + 14, 13 * TS, 22, ['#ffc72e', '#fff8e0'], 7); onDie(); }
    if (n === 'win') { burst(x, y + 60, 40, ['#d6303a', '#fff', '#3a8a4d'], 8); onWin(); }
  }
}
function frame() {
  tick++;
  if (mode === 'play' && hold > 0) { hold--; return; }
  if (mode === 'play') { time++; step(W, key); events(); }
  else if (mode === 'dead') deadT++;
  else if (mode === 'menu') W.cam = (W.cam + .8) % Math.max(1, W.w * TS - VW);
  if (toast && --toast.n <= 0) toast = null;
  if (shake > 0) shake--;
  if (mode === 'play') for (const e of W.ents) if ((e.t === 'bora' || e.t === 'audi') && (e.a || !e.sky) && tick % 5 === 0) fx.push({ x: e.x + ((e.vx || e.go) > 0 ? 0 : e.w), y: e.y + e.h - 6, vx: -(e.vx || e.go) * .15, vy: -.7, n: 40, smoke: 1, s: 6 });
  const mtz = mode === 'play' && W.ents.find(e => e.t === 'boss' && e.k === 4 && e.a);
  if (mtz && tick % (mtz.st ? 2 : 7) === 0) fx.push({ x: mtz.x + 36, y: mtz.y - 24, vx: (Math.random() - .5) * .8, vy: -1.4, n: 40, smoke: 1, s: mtz.st ? 8 : 5 });
  fx = fx.filter(f => { f.x += f.vx; f.y += f.vy; if (!f.txt && !f.smoke) f.vy += .4; return --f.n > 0; });
}
function render() {
  const th = THEMES[LEVELS[W.li].theme], cam = Math.round(W.cam * 2) / 2, k = cv.width / VW;
  g.setTransform(k, 0, 0, k, 0, 0); drawBg(th, cam);
  g.save(); g.translate(-cam + (shake ? (Math.random() - .5) * shake : 0), shake ? (Math.random() - .5) * shake : 0);
  const back = e => ['sign', 'check', 'goal', 'olasz', 'pop'].includes(e.t);
  W.ents.forEach(e => back(e) && drawEnt(W, e, tick));
  W.ents.forEach(e => e.t === 'bottle' && drawEnt(W, e, tick));
  drawTiles(W, th, false);
  W.ents.forEach(e => !back(e) && e.t !== 'bottle' && drawEnt(W, e, tick));
  if (mode !== 'menu') {
    if (mode === 'dead') { const p = { ...W.p, on: 0, sh: 0, y: W.dead.cause === 'godor' ? VH + 200 : deadY - 11 * deadT + .32 * deadT * deadT }; drawHero(p, tick, deadT || 1); }
    else drawHero(W.p, tick, 0);
  }
  drawTiles(W, th, true); drawBeer(W, tick);
  for (const f of fx) {
    if (f.txt) T(f.txt, f.x, f.y, f.c, 17, 'center', '#000');
    else if (f.smoke) O(`rgba(25,25,28,${f.n / 75})`, f.x, f.y, f.s + (40 - f.n) * .3);
    else R(f.c, f.x - f.s / 2, f.y - f.s / 2, f.s, f.s);
  }
  g.restore();
  if (mode === 'menu') return;
  T(`${li + 1}. ${LEVELS[li].name}`, 14, 22, '#fff', 17, 'left', '#000'); T(`Élet: ${lives}   ${W.coins * 20} Ft   ${(time / 60).toFixed(0)} mp`, 14, 46, '#ffe14d', 17, 'left', '#000');
  if (W.p.rev > 0) T(`Pálinka: ${Math.ceil(W.p.rev / 60)}`, 14, 70, '#d9a6ff', 17, 'left', '#000');
  if (W.p.fast > 0) T(`Erős Pista: ${Math.ceil(W.p.fast / 60)}`, 14, 70 + (W.p.rev > 0 ? 24 : 0), '#ff8a70', 17, 'left', '#000');
  const b = W.ents.find(e => e.t === 'boss');
  if (b && b.a) {
    const B = BOSS[b.k];
    if (b.a === 1) {
      T(B.name, VW / 2, 24, '#fff', 22, 'center', '#000');
      for (let i = 0; i < B.hp; i++) RR(i < b.hp ? '#e0312b' : '#0006', VW / 2 - B.hp * 17 + i * 34 + 2, 40, 30, 12, 4);
      T(B.tip, VW / 2, 70, '#ffe14d', 16, 'center', '#000');
      if (b.k === 1) { RR('#7a5230', VW / 2 - 116, 88, 232, 62, 6); RR('#1f4a38', VW / 2 - 110, 94, 220, 50, 3); T(`${b.q.s} = ?`, VW / 2, 120, '#fff', 30); }
      if (b.k === 4) { if (b.sayN > 0) bubble(b.say, b.x - cam + 90, b.y - 112); }
      else if (b.age % 200 < 95) bubble(B.line, b.x - cam - 20, b.y - 78);
    } else if (talk++ < 260) bubble(B.end, b.x - cam + (b.k === 4 ? 90 : -20), b.y - (b.k === 4 ? 112 : 78));
  }
  if (hold > 0 && mode === 'play') { T('Folytatjuk…', VW / 2, 200, '#fff', 26, 'center', '#000'); T(String(Math.ceil(hold / 30)), VW / 2, 250, '#ffe14d', 60, 'center', '#000'); }
  if (toast && mode === 'play') { g.globalAlpha = Math.min(1, toast.n / 25); T(toast.s, VW / 2, b && b.a === 1 ? 176 : 112, '#fff', 25, 'center', '#000'); g.globalAlpha = 1; }
}
function size() {
  const s = Math.min(innerWidth / VW, innerHeight / VH); // a CSS a maradék helyre teszi a gombokat
  cv.style.width = VW * s + 'px'; cv.style.height = VH * s + 'px';
  const d = Math.min(devicePixelRatio || 1, 2, Math.max(1, 1920 / (VW * s))); cv.width = Math.round(VW * s * d); cv.height = Math.round(VH * s * d);
}
addEventListener('resize', size); size();
let last = 0, acc = 0;
function loop(t) {
  acc += Math.min(100, t - last); last = t;
  while (acc >= 1000 / 60) { frame(); acc -= 1000 / 60; }
  render(); requestAnimationFrame(loop);
}
setSnd(save.snd); menu(); setTouch(matchMedia('(pointer:coarse)').matches || (navigator.maxTouchPoints > 1 && /iPad|iPhone|Mac/.test(navigator.platform))); requestAnimationFrame(loop);
