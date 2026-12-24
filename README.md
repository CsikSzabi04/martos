# Gyuri RageGame – Magyar Kiadás

Böngészős 2D rage-platformer, 10 pályával és 4 főbossal. Sima HTML + JavaScript, nincs build és nincs függőség.

## Indítás és publikálás
- **Helyben:** nyisd meg az `index.html`-t.
- **GitHub + Vercel:** töltsd fel a mappát egy repóba, majd Vercelen *Add New → Project → Import*. Framework: **Other**, a build parancs maradjon üresen.

## Irányítás
`←` `→` / `A` `D` mozgás, `Szóköz` / `↑` / `W` ugrás (hosszabban nyomva magasabb), `R` újra, `M` hang, `Esc` menü (a játék megáll, és pontosan onnan folytatható, az oldal bezárása után is). 

**iPad, telefon:** a játék felismeri, ha nincs billentyűzet, és kiteszi a mozgás-, ugrás- és újra gombokat. Ha billentyűt nyomsz, eltűnnek, érintésre visszajönnek. Safariban a *Megosztás → Főképernyőhöz adás* után teljes képernyőn fut.

Teszteléshez a `?mind=1` a cím végén minden pályát kinyit, a `?boss=4` (1–4) pedig a Start gombbal a boss előtti lángososhoz visz.

## Mit hol cserélj
| Mi | Hol |
|---|---|
| Főszereplő feje | `assets/fej.png` (átlátszó hátterű) |
| Petya Borája | `assets/bora.png` (balra nézzen) |
| Gerzsó Audija | `assets/audi.png` (balra nézzen); új képnél a kerekek és a rendszám helye: `js/draw.js`, `CARS` |
| Bossok feje | `assets/boss1.png` (matek), `boss2.png` (pókok), `boss3.png` (fakanál); új képnél a méret és az áll helye: `js/draw.js`, `HEADS` |
| Főképernyő-ikon | `assets/ikon.png` |
| Végső boss | `assets/traktor.png` (balra nézzen), a vezető feje: `assets/boss4.png`, ha van; beszólások: `js/engine.js`, `SAY` |
| Halálhang | `assets/halal.mp3` |
| Halálszövegek | `js/main.js`, `MSG` |
| Boss mondatok, életerő | `js/engine.js`, `BOSS` |
| Pályák, táblák | `js/levels.js` |

Pályamódosítás után a `node tools/bot.js` végigjátssza az összeset, és szól, ha valamelyik teljesíthetetlen lett (`node tools/bot.js 4` csak a negyediket).
