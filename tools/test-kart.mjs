// Turbo Kart: Strecken, Physik, Missionen, Zahlentor und Spielstand. Ein Autopilot fährt jedes der 104 Level:
// Schafft er es, ist es auch für ein Kind machbar.
// Aufruf: node tools/test-kart.mjs
import fs from "node:fs";
import vm from "node:vm";
const ctx = { console, Math, Date, JSON, Object, Array, String, Number, Float32Array, isFinite, Infinity };
ctx.window = ctx; vm.createContext(ctx);
for (const f of ["kart-strecken.js", "kart-strassen.js", "kart-reise.js", "kart-welttour.js", "kart.js"]) vm.runInContext(fs.readFileSync(new URL("../public/" + f, import.meta.url), "utf8"), ctx, { filename: f });
const K = ctx.LN_KART, { KART, LEVEL, STRECKEN } = K, DT = 1 / 60;
let n = 0, fehler = 0;
const ok = (bed, text) => { n++; if (!bed) { fehler++; console.log("FEHLER:", text); } };
const winkel = (d) => { while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };

// ---------- Strecken ----------
ok(LEVEL.length === 104 && Object.keys(STRECKEN).length === 50, "104 Level auf fünfzig Strecken");
ok(Object.keys(STRECKEN).every((id) => LEVEL.filter((l) => l.strecke === id).length >= 2), "jede Strecke kommt mindestens zweimal vor, immer anders");
ok(new Set(LEVEL.map((l) => l.id)).size === 104 && new Set(LEVEL.map((l) => l.name)).size === 104, "Kennungen und Namen sind eindeutig");
for (const id of Object.keys(STRECKEN)) for (const sp of [false, true]) {
  const S = KART.baue(id, sp), P = S.pts, N = S.N, D = STRECKEN[id], wo = id + (sp ? " gespiegelt" : "");
  const st = P.map((p, i) => Math.hypot(P[(i + 1) % N].x - p.x, P[(i + 1) % N].y - p.y));
  ok(Math.max(...st) - Math.min(...st) < 0.6, `${wo}: gleich lange Stücke`);
  ok(P.every((p) => Math.min(p.x, p.y, S.welt - p.x, S.welt - p.y) > D.halb + 15), `${wo}: liegt ganz in der Welt`);
  let eng = Infinity; for (let i = 0; i < N; i += 2) for (let j = i + 60; j < N; j += 2) if (N - (j - i) > 60) eng = Math.min(eng, Math.hypot(P[i].x - P[j].x, P[i].y - P[j].y));
  if (!D.kreuzung) ok(eng > 2 * D.halb + 24 && (!D.strasse || eng > 2 * D.halb + 60), `${wo}: berührt sich nirgends selbst (${eng.toFixed(0)})`); else ok(eng < 20, `${wo}: kreuzt sich`);
  let radius = Infinity; for (let i = 0; i < N; i++) radius = Math.min(radius, 48 / Math.max(1e-6, Math.abs(winkel(P[(i + 8) % N].w - P[i].w))));
  if (D.strasse) {
    ok(radius > 118, `${wo}: Kurven passen zum hohen Tempo (Radius ${radius.toFixed(0)})`);
    ok(Math.max(...S.e) - Math.min(...S.e) > 45 && Math.min(...S.e) === 0, `${wo}: geht spürbar hoch und runter (${Math.max(...S.e).toFixed(0)} hoch)`);
    ok(Math.max(...Array.from(S.st, Math.abs)) < 0.42, `${wo}: nirgends zu steil (${Math.max(...Array.from(S.st, Math.abs)).toFixed(2)})`);
    ok(S.e.every((x) => isFinite(x)) && S.blitzer.length === 4 && (D.verkehr === null ? id === "rennstrecke" : D.verkehr.n > 4), `${wo}: Höhen, Blitzer und Verkehr sind da`);
  } else ok(S.e.every((x) => x === 0), `${wo}: ist flach`);
  ok(radius > 55, `${wo}: keine zu enge Kurve (Radius ${radius.toFixed(0)})`);
  for (const r of S.rampen) { ok(Math.abs(winkel(P[(r.i + r.loch) % N].w - P[r.i].w)) < 0.75, `${wo}: nach der Rampe geht es fast gerade weiter (${(r.i / N).toFixed(2)}: ${winkel(P[(r.i + r.loch) % N].w - P[r.i].w).toFixed(2)})`); for (const t of S.tor) { const e = (t - r.i + N) % N; ok(e > r.loch + 20 && N - e > 20, `${wo}: kein Zahlentor an einer Rampe`); } }
  ok(S.tor.length === 2 && S.tor.every((t) => Math.abs(winkel(P[(t + 12) % N].w - P[(t - 12 + N) % N].w)) < 0.6), `${wo}: Zahlentore stehen auf geraden Stücken`);
  ok(S.reihen.length >= 4, `${wo}: genug Sammelreihen`);
}

// ---------- Autopilot fährt alle Level ----------
function pilot(s, geuebt, r, q) {
  const f = s.spieler; if (!geuebt && Math.floor(s.t * 1.5) !== f.merk) { f.merk = Math.floor(s.t * 1.5); f.bahn2 = (r() * 2 - 1) * 0.6; }
  f.bahn = geuebt ? 0 : f.bahn2 || 0;
  if (s.art === "slalom") { const g = s.tore.find((x) => x.ok === null); if (g && g.fs - f.fs < 60) f.bahn = g.q / s.S.halb[g.i]; } // zielt auf das nächste Fahnentor
  // Auf den Straßen: rechts bleiben, wenn Gegenverkehr kommt, und Autos ausweichen
  if (s.verkehr.length) {
    const N = s.S.N, H = s.S.halb[f.idx]; if (s.S.daten.verkehr.gegen) f.bahn = f.bahn * 0.4 + 0.42;
    if (geuebt || r() < 0.6) for (const v of s.verkehr) { let u = v.i - f.idx; if (u > N / 2) u -= N; if (u < -N / 2) u += N; if (u > -2 && u < (geuebt ? 34 : 22) && Math.abs(v.q - f.q) < 24) f.aus = { q: v.q + (v.q > 0 ? -28 : 28), bis: s.t + 0.35 }; }
    if (f.aus && s.t < f.aus.bis) f.bahn = f.aus.q / H;
  }
  if (s.spur && s.spur.ok === null) f.bahn = s.spur.q[s.spur.richtig] / s.S.halb[f.idx];
  const l = KART.lenkNach(f, KART.zielPunkt(s, f, (geuebt ? 9 : 13) + Math.floor(f.v / 45)));
  q.push(Math.abs(l) > (geuebt ? 0.18 : 0.3) ? Math.sign(l) : 0);
  return { richtung: q.length > (geuebt ? 5 : 10) ? q.shift() : 0, item: (!!f.item || f.nitro > 0.6) && r() < 0.03 };
}
function fahre(level, seed, geuebt, opt) {
  const s = Object.assign(KART.neu(seed, Object.assign({ level }, opt)), { sek: 2 }), r = K.zufall(seed * 7 + 1), q = []; let gras = 0, i = 0;
  while (!s.vorbei && i++ < 30000) { if (s.frage && s.frage.phase === "frage") KART.antworte(s, r() < 0.7 ? s.frage.richtig : 0, r() * 4, 2); KART.schritt(s, DT, pilot(s, geuebt, r, q)); if (s.spieler.gras > 0) gras += DT; }
  s.grasZeit = gras; return s;
}
for (const L of LEVEL) {
  let kind = 0, koennen = 0;
  for (let seed = 1; seed <= 4; seed++) {
    const g = fahre(L.nr, seed, true), k = fahre(L.nr, seed, false);
    ok(g.vorbei && (g.grund === "ziel" || g.grund === "gefangen" || g.grund === "ko" || (g.grund === "sturm" && seed > 1) || (g.grund === "eis" && seed > 1)), `${L.id} Seed ${seed}: geübt ans Ziel (${g.grund})`);
    ok(g.grasZeit < g.t * 0.15, `${L.id} Seed ${seed}: geübt kaum im Gras (${g.grasZeit.toFixed(1)} s)`);
    ok(k.vorbei && k.t < 230, `${L.id} Seed ${seed}: auch ungeübt fertig (${k.t.toFixed(0)} s)`);
    ok(g.punkte > 0 && g.sterne >= 0 && g.sterne <= 3 && isFinite(g.punkte), `${L.id} Seed ${seed}: Punkte und Sterne`);
    if (L.art === "rennen") ok(g.fahrer.every((f) => f.fs > (g.runden - 1) * g.S.N), `${L.id} Seed ${seed}: alle Gegner kommen gut voran`);
    kind += k.sterne; koennen += g.sterne;
  }
  ok(koennen >= 2, `${L.id}: mit Übung gibt es Sterne (${koennen} in vier Fahrten)`);
  if (L.nr < 4) ok(kind >= 3, `${L.id}: am Anfang gibt es auch ungeübt Sterne (${kind} in vier Fahrten)`);
}

// ---------- Physik ----------
const neu = (level, opt) => { const s = KART.neu(5, Object.assign({ level }, opt)); s.t = 0; return s; };
const setze = (s, i, q) => { const o = KART.ort(s.S, i, q || 0); Object.assign(s.spieler, { x: o.x, y: o.y, w: o.w, vw: o.w, idx: (i + s.S.N) % s.S.N, fs: i, q: q || 0 }); };
{
  const c = KART.neu(2, { level: 0 }), x0 = c.spieler.x; for (let i = 0; i < 120; i++) KART.schritt(c, DT, { richtung: 1 });
  ok(c.spieler.x === x0 && c.t < 0, "während des Countdowns steht alles");
  const a = neu(0), b = neu(0); setze(a, 100, 85); setze(b, 100, 0); a.spieler.v = b.spieler.v = 240; for (let i = 0; i < 25; i++) { KART.schritt(a, DT, {}); KART.schritt(b, DT, {}); }
  ok(a.spieler.v < b.spieler.v * 0.85, "auf der Wiese wird man langsam");
  const w = neu(0), vor = w.spieler.fs, weit = w.S.pts[(w.spieler.idx + 250) % w.S.N]; w.spieler.x = weit.x; w.spieler.y = weit.y; KART.schritt(w, DT, {}); ok(w.spieler.fs - vor < 45, "Abkürzen quer über die Wiese zählt nicht");
  const d = neu(0); setze(d, 180); d.spieler.v = 230; for (let i = 0; i < 66; i++) KART.schritt(d, DT, { richtung: i % 6 < 4 ? 1 : 0 }); ok(d.spieler.drift > 0.4, `durch die Kurve gelenkt, auch mit Tippen: Funken (${d.spieler.drift.toFixed(2)})`); for (let i = 0; i < 16; i++) KART.schritt(d, DT, { richtung: 0 }); ok(d.spieler.turbo > 0.3, "losgelassen: Funken-Turbo");
  const h = neu(0); h.spieler.w += 1; h.spieler.vw = h.spieler.w; for (let i = 0; i < 90; i++) KART.schritt(h, DT, {}); ok(Math.abs(winkel(h.spieler.w - h.S.pts[h.spieler.idx].w)) < 0.5, "Lenkhilfe dreht in Fahrtrichtung");
  const r = neu(1), ra = r.S.rampen[0]; setze(r, ra.i - 4, ra.q); r.spieler.v = 235; let hoch = 0, nass = false; for (let i = 0; i < 70; i++) { KART.schritt(r, DT, {}); hoch = Math.max(hoch, r.spieler.h); if (r.spieler.nass > 0) nass = true; } ok(hoch > 10 && !nass, `Rampe: mit Schwung über den Graben (${hoch.toFixed(0)} hoch)`);
  const mo = neu(LEVEL.findIndex((l) => l.strecke === "mond")), rm = mo.S.rampen[0]; setze(mo, rm.i - 4, rm.q); mo.spieler.v = 235; let luft = 0; for (let i = 0; i < 160; i++) { KART.schritt(mo, DT, {}); if (mo.spieler.h > 0) luft += DT; } ok(luft > 1.2, `auf dem Mond fliegt man lange (${luft.toFixed(1)} s)`);
  const p = neu(0); p.pfuetzen.push({ x: p.spieler.x + Math.cos(p.spieler.w) * 5, y: p.spieler.y + Math.sin(p.spieler.w) * 5, t: 0, von: p.fahrer[0] }); p.spieler.schild = 5; for (let i = 0; i < 8; i++) KART.schritt(p, DT, {}); ok(p.spieler.schleudern <= 0 && p.spieler.schild <= 0, "die Seifenblase fängt einen Treffer ab");
  for (const item of Object.keys(K.ITEMS)) { const s = neu(0); s.spieler.item = item; KART.schritt(s, DT, { item: true }); ok(s.spieler.item === null, `Item ${item} wird benutzt`); }
  const v = neu(4); v.spieler.immun = 0; for (let k = 0; k < 3; k++) { v.dachs.immun = 0; v.spieler.x = v.dachs.x; v.spieler.y = v.dachs.y + 10; KART.schritt(v, DT, {}); } ok(v.gefangen === 3 && v.grund === "gefangen" && v.sterne === 3, "Dachs dreimal erwischt: drei Sterne");
}

{
  const nr = (art) => LEVEL.findIndex((l) => l.art === art);
  const e = neu(nr("eis")); ok(e.kugeln === 5 && e.hind.length > e.S.hind.length, "Eis-Lieferung: fünf Kugeln und mehr Gewimmel als sonst");
  e.spieler.immun = 0; KART.treffer(e, e.spieler, "Rumms!"); ok(e.kugeln === 4, "ein Rumms kostet eine Kugel"); e.spieler.immun = 0; e.spieler.schild = 5; KART.treffer(e, e.spieler, "Rumms!"); ok(e.kugeln === 4, "die Seifenblase schützt das Eis");
  for (let i = 0; i < 4; i++) { e.spieler.immun = 0; e.spieler.schild = 0; KART.treffer(e, e.spieler, "Rumms!"); } KART.schritt(e, DT, {}); ok(e.kugeln === 0 && e.grund === "eis" && e.sterne === 0, "ohne Kugeln ist die Lieferung vorbei");
  for (const L of LEVEL.filter((l) => l.art === "slalom")) { const s = neu(L.nr); ok(s.tore.length >= 16 && s.tore.every((g) => Math.abs(g.q) + g.b < s.S.halb[g.i] + 12), `${L.id}: genug Tore, alle auf der Straße (${s.tore.length})`); const g = s.tore[0]; setze(s, g.i - 6, g.q); s.spieler.v = 200; for (let i = 0; i < 20; i++) KART.schritt(s, DT, {}); ok(g.ok === true && s.getroffen === 1 && s.spieler.turbo > 0, `${L.id}: Tor getroffen gibt einen Schubs`); const h = s.tore[1]; setze(s, h.i - 6, -h.q); for (let i = 0; i < 20; i++) KART.schritt(s, DT, {}); ok(h.ok === false && s.getroffen === 1, `${L.id}: daneben zählt nicht, kostet aber nichts`); }
  const w = neu(LEVEL.findIndex((l) => l.strecke === "wolken")), fe = w.S.hind.find((h) => h.typ === "feder"); setze(w, fe.a - 6, fe.seite * w.S.halb[fe.a]); w.spieler.v = 200; let hoch = 0; for (let i = 0; i < 60; i++) { KART.schritt(w, DT, {}); hoch = Math.max(hoch, w.spieler.h); } ok(hoch > 15, `Trampolin wirft hoch (${hoch.toFixed(0)})`);
}

// ---------- Zahlentor ----------
const bilder = Array.from({ length: 100 }, (_, i) => "Bild" + (i + 1));
const quelle = (tor, zahlen) => { const st = K.standLesen({ tor, zahlen }); return K.fragenQuelle(st, { bilder }); };
for (const L of LEVEL) for (const an of [1, 2]) {
  const s = KART.neu(3, { level: L.nr, tor: an, frage: quelle({ an, bis: 20 }) }), jeRunde = Array.from({ length: s.runden }, (_, r) => s.torListe.filter((t) => Math.floor(t / s.S.N) === r).length);
  ok(jeRunde.every((x) => x <= an && x >= 1), `${L.id}: höchstens ${an} Frage(n) pro Runde (${jeRunde})`);
}
ok(KART.neu(3, { level: 0 }).torListe.length === 0, "ausgeschaltet: keine Frage");
{
  const frage = (sek, richtig) => {
    const s = neu(0, { tor: 1, frage: quelle({ an: 1, bis: 20 }) }); setze(s, s.torListe[0] - 20); s.spieler.v = 200; let i = 0; while (!(s.frage && s.frage.phase === "frage") && i++ < 200) KART.schritt(s, DT, {});
    const orte = s.fahrer.map((f) => f.x + "," + f.y).join(), t = s.t; for (let k = 0; k < 60; k++) KART.schritt(s, DT, { richtung: 1 });
    ok(s.fahrer.map((f) => f.x + "," + f.y).join() === orte && s.t === t, "während der Frage stehen alle Karts und die Uhr");
    KART.antworte(s, richtig ? s.frage.richtig : (s.frage.richtig + 1) % 4, sek, 2); for (let k = 0; k < 200 && s.frage; k++) KART.schritt(s, DT, {}); return s;
  };
  ok(frage(1.9, true).spieler.blitz > 1.8, "1,9 Sekunden: Blitz-Turbo"); ok(frage(0.9, true).spieler.blitz > 2.6, "0,9 Sekunden: Turbo hält länger");
  ok(frage(2.1, true).spieler.blitz <= 0, "2,1 Sekunden: richtig, aber kein Turbo"); const f = frage(0.5, false); ok(f.spieler.blitz <= 0 && f.spieler.v > 150, "falsch: kein Turbo, aber auch keine Strafe");
  const q = quelle({ an: 1, bis: 10 }), r = K.zufall(4), gesehen = new Set(); let letzte = 0;
  for (let i = 0; i < 300; i++) { const x = q(r); gesehen.add(x.id); ok(x.id >= 1 && x.id <= 10 && x.id !== letzte && x.optionen.length === 4 && new Set(x.optionen).size === 4 && (x.frage === String(x.id) ? x.optionen[x.richtig] === "Bild" + x.id : x.frage === "Bild" + x.id && x.optionen[x.richtig] === String(x.id)), "Frage passt zu Zahl und Bild"); letzte = x.id; }
  ok(gesehen.size === 10, "alle Zahlen im gewählten Bereich kommen dran");
  for (const art of ["einmaleins", "minus"]) for (let i = 0; i < 500; i++) { const x = K.rechenFrage(art, r), [a, op, b] = x.frage.split(" "), e = op === "·" ? a * b : op === ":" ? a / b : a - b; ok(Number(x.optionen[x.richtig]) === e && new Set(x.optionen).size === 4 && x.optionen.every((o) => Number(o) > 0), `${x.frage} = ${x.optionen[x.richtig]}`); }
  const viel = quelle({ an: 1, bis: 10 }, Object.fromEntries(Array.from({ length: 10 }, (_, i) => [i + 1, { r: i === 2 ? 0 : 5, n: 5 }]))); let drei = 0; for (let i = 0; i < 400; i++) if (viel(r).id === 3) drei++; ok(drei > 50, `unsichere Zahlen kommen öfter (${drei} von 400)`);
}

// ---------- Straßenrennen ----------
{
  const nr = (id) => LEVEL.findIndex((l) => l.id === id), st = (id, opt) => Object.assign(neu(nr(id), opt), { sek: 2 });
  const j = st("j1"), auf = j.S.st.indexOf(Math.max(...j.S.st)), ab = j.S.st.indexOf(Math.min(...j.S.st)), tempo = (i) => { const s = st("j1"); s.verkehr = []; setze(s, i); s.spieler.v = 290; for (let k = 0; k < 40; k++) KART.schritt(s, DT, {}); return s.spieler.v; };
  ok(tempo(ab) > tempo(auf) + 25, `bergab schneller als bergauf (${tempo(ab).toFixed(0)} gegen ${tempo(auf).toFixed(0)})`);
  const ku = st("j2"); ku.verkehr = []; setze(ku, ku.S.kuppen[0] - 25); ku.spieler.v = 320; ku.spieler.turbo = 2; let hoch = 0; for (let k = 0; k < 90; k++) { KART.schritt(ku, DT, {}); hoch = Math.max(hoch, ku.spieler.h); } ok(hoch > 1.5, `über die Kuppe hebt man ab (${hoch.toFixed(1)})`);
  const v = st("i1"); ok(v.verkehr.length > 8, "Verkehr ist unterwegs"); setze(v, 200, v.verkehr[0].q); v.verkehr = [Object.assign(v.verkehr[0], { i: 206, du: 6 })]; v.spieler.v = 300; for (let k = 0; k < 20; k++) KART.schritt(v, DT, {}); ok(v.spieler.immun > 0 && v.spieler.v < 200, "Auffahren bremst");
  const kn = st("i1"), ge = kn.S.turbo[0].i; kn.t = 5; setze(kn, ge, 20); kn.verkehr = [Object.assign(kn.verkehr[0], { i: ge + 6, q: 42, du: 6, dir: 1, l: 11, b: 8, v: 90 })]; kn.spieler.v = 300; for (let k = 0; k < 30; k++) { KART.schritt(kn, DT, {}); } ok(kn.knapp === 1 && kn.ueberholt === 1 && kn.spieler.nitro > 0.1, "knapp vorbei füllt das Nitro");
  const ni = st("i1"); ni.verkehr = []; setze(ni, 60); ni.spieler.v = 280; ni.spieler.nitro = 1; for (let k = 0; k < 60; k++) KART.schritt(ni, DT, { item: k === 0 }); ok(ni.spieler.nitro < 0.2 && ni.spieler.v > 380, `Nitro schiebt (${KART.kmh(ni.spieler.v)} km/h)`);
  const flach = neu(0); flach.spieler.nitro = 0; KART.nitroPlus(flach, flach.spieler, 1); ok(flach.spieler.nitro === 0, "Nitro gibt es nur auf den Straßen");
  const b = st("i3"); b.verkehr = []; setze(b, b.blitz[0].fs - 6); b.spieler.v = 300; for (let k = 0; k < 20; k++) KART.schritt(b, DT, {}); ok(b.blitz[0].v > 200 && KART.blitzSchnitt(b) === b.blitz[0].v, "Blitzer misst das Tempo");
  const ko = st("i5"), N = ko.S.N; ko.fahrer.forEach((f, i) => { f.fs = i === 0 ? N - 40 : N + 5 + i; }); KART.schritt(ko, DT, {}); ok(ko.fahrer.length === 3 && ko.raus.length === 1 && ko.fertig == null, "K.-o.: der Letzte der Runde scheidet aus"); ko.fahrer.forEach((f) => { f.fs = f.spieler ? 2 * N - 50 : 2 * N + 5; }); KART.schritt(ko, DT, {}); ok(ko.grund === "ko" && ko.platz === 3 && ko.sterne === 1, "K.-o.: selbst Letzte ist man raus, Platz und Stern stimmen");
  const w = st("j3"); w.t = 10; w.sturm.fs = w.spieler.fs - 0.01; KART.schritt(w, DT, {}); ok(w.erwischt === 1 && w.spieler.fs - w.sturm.fs > 100, "Sturm: einmal erwischt, dann wieder Vorsprung");
  ok(neu(nr("k1")).wetter === "regen" && neu(0).wetter === "", "Wetter kommt von der Strecke");
}
// ---------- Etappenjagd, Duell, Flugshow ----------
{
  const nr = (id) => LEVEL.findIndex((l) => l.id === id), st = (id, opt) => { const s = neu(nr(id), opt); s.sek = 2; s.verkehr = []; return s; };
  const e = st("m3"), r0 = e.rest; ok(e.etappen.length === 8 && r0 > 8, `Etappenjagd: acht Tore und Startzeit (${r0.toFixed(1)} s)`); setze(e, e.etappen[0].fs - 1); e.spieler.v = 250; KART.schritt(e, DT, {}); for (let i = 0; i < 10; i++) KART.schritt(e, DT, {}); ok(e.etappen[0].ok && e.rest > r0 + 3 && !e.etappen[1].ok, "jedes Tor gibt neue Zeit"); e.rest = 0.01; KART.schritt(e, DT, {}); ok(e.grund === "zeit" && e.sterne === 0, "ist die Uhr leer, ist Schluss");
  const e2 = st("m3", { tor: 1, frage: quelle({ an: 1, bis: 20 }) }); setze(e2, e2.torListe[0] - 18); e2.spieler.v = 200; for (let i = 0; i < 90; i++) KART.schritt(e2, DT, {}); const rest = e2.rest; for (let i = 0; i < 60; i++) KART.schritt(e2, DT, {}); ok(e2.frage && e2.rest === rest, "im Zahlentor steht auch die Etappenuhr");
  const d = st("m5"); ok(d.fahrer.length === 2 && d.boss.name === "Kater Karacho" && !d.boss.spieler, "Duell: nur zwei Autos"); setze(d, 2 * d.S.N - 2); d.spieler.v = 250; for (let i = 0; i < 10; i++) KART.schritt(d, DT, {}); ok(d.grund === "ziel" && d.platz === 1 && d.sterne === 3, "vor dem Boss im Ziel: drei Sterne");
  const d2 = st("m5"); d2.t = 60; d2.boss.ziel = 58; setze(d2, 2 * d2.S.N - 2); d2.spieler.v = 250; for (let i = 0; i < 10; i++) KART.schritt(d2, DT, {}); ok(d2.platz === 2 && d2.sterne === 2, "knapp dahinter: zwei Sterne");
  const f = st("n4"), ra = f.S.rampen[0]; setze(f, ra.i - 5, ra.q); f.spieler.v = 320; for (let i = 0; i < 120; i++) KART.schritt(f, DT, {}); ok(f.flug === 1 && f.luftzeit > 0.5, `Flugshow: der Sprung zählt (${f.luftzeit.toFixed(1)} s)`);
  for (const id of Object.keys(STRECKEN)) for (const r of KART.baue(id).rampen) if (STRECKEN[id].strasse) ok(r.i > KART.baue(id).N * 0.06, `${id}: keine Rampe direkt nach dem Start`);
  ok(neu(nr("o2")).wetter === "nebel" && neu(nr("o1")).wetter === "sandsturm", "Nebel und Sandsturm kommen von der Strecke");
  const alt = K.standLesen({ freiS: 19, level: { l5: { s: 2, z: 90, v: 0, g: 2 } } }); ok(alt.freiS === 20 && K.standLesen({ freiS: 19 }).freiS === 19, "wer das alte Finale geschafft hat, darf gleich ins neue Level 21");
  ok(!K.auswahl({ stand: Object.assign(K.standLesen({}), { tor: Object.assign(K.standLesen({}).tor, { alle: 1 }) }), gewaehlt: nr("n4"), sperre: "", kosten: "", ding: "Knochen" }).includes("undefined") && LEVEL.slice(64).every((l) => l.text.length < 125), "Texte der neuen Level sind kurz und vollständig");
}
// ---------- Nitro-Rausch, Lok-Flucht, Geschenke, freie Bahn ----------
{
  const nr = (id) => LEVEL.findIndex((l) => l.id === id), st = (id, opt) => { const s = neu(nr(id), opt); s.sek = 2; return s; };
  const a = st("q4", { grad: 1 }), b = st("q2", { grad: 1 }); b.verkehr = []; a.spieler.nitro = b.spieler.nitro = 0; let gegner = false; for (let i = 0; i < 60 * 14; i++) { KART.schritt(a, DT, {}); KART.schritt(b, DT, {}); if (a.fahrer.some((f) => !f.spieler && f.blitz > 0)) gegner = true; }
  ok(a.spieler.nitro > 0.6 && a.spieler.nitro > b.spieler.nitro + 0.4, "Nitro-Rausch: das Nitro füllt sich von selbst"); ok(gegner, "und die Gegner zünden auch, sogar auf Gemütlich"); ok(a.verkehr.length === 0, "im Rennpalast ist freie Bahn");
  const l = st("s3"); l.verkehr = []; l.t = 5; l.sturm.fs = l.spieler.fs + 1; KART.schritt(l, DT, {}); ok(l.erwischt === 1 && l.art === "sturm", "die Lok erwischt einen wie der Sturm");
  ok(LEVEL[nr("q3")].stueck.length === 2 && st("q3").knochen.some((k) => k.gold), "Geschenke-Fahrt: auch goldene Geschenke");
  const f = st("t2"), S = f.S; setze(f, S.kuppen[1] - 30); f.verkehr = []; f.spieler.v = 330; for (let i = 0; i < 150; i++) KART.schritt(f, DT, {}); ok(f.luftzeit > 0.8, `auf der Achterbahn hebt man an der Bergspitze ab (${f.luftzeit.toFixed(1)} s)`);
  const seite = K.auswahl({ stand: K.standLesen({ tor: { alle: 1 } }), gewaehlt: nr("s3"), sperre: "", kosten: "", ding: "Knochen" }); ok(seite.includes("Lok-Flucht") && !seite.includes("undefined"), "Levelkarte nennt die Spielart"); ok(LEVEL.slice(84).every((x) => x.text.length < 125), "Texte der neuen Level sind kurz");
  ok(K.standLesen({ freiS: 39, level: { p5: { s: 1, z: 90, v: 0 } } }).freiS === 40, "nach dem Sternenfinale geht es mit Level 41 weiter");
}
// Stufen: jede ist in allem schwerer als die davor
for (let g = 2; g <= 5; g++) { const x = KART.GRADE[g - 1], y = KART.GRADE[g]; ok(y.tempo > x.tempo + 0.05 && y.lo > x.lo && y.hi > x.hi && y.ziel > x.ziel && y.zeit < x.zeit && y.etappe < x.etappe && y.sturm > x.sturm && y.punkte > x.punkte, `${y.name} ist in allem schwerer als ${x.name}`); }
{ const s = neu(LEVEL.findIndex((l) => l.id === "m1"), { grad: 5 }); s.verkehr = []; setze(s, 200); s.spieler.v = 250; let z = 0; for (let i = 0; i < 60 * 20; i++) { KART.schritt(s, DT, {}); if (s.fahrer.some((f) => !f.spieler && f.blitz > 0)) z++; } ok(z > 20, "auf Legende holen die Gegner mit Nitro auf"); }
// ---------- Schwierigkeit ----------
{
  const ziel = (id, grad) => KART.ziele(KART.neu(1, { level: LEVEL.findIndex((l) => l.id === id), grad }));
  ok(ziel("a3", 5)[2] > ziel("a3", 2)[2] && ziel("a3", 1)[2] < ziel("a3", 2)[2] && ziel("e3", 5)[2] > ziel("e3", 2)[2] && ziel("i3", 5)[2] > ziel("i3", 2)[2], "schwerer heißt höhere Ziele");
  const tempi = [1, 2, 3, 4, 5].map((grad) => KART.neu(1, { level: 0, grad }).fahrer[0].tempo); ok(tempi.every((x, i) => !i || x > tempi[i - 1]), "jede Stufe hat schnellere Gegner");
  const schnitt = (id, grad) => { let m = 0; for (let k = 1; k <= 5; k++) m += fahre(LEVEL.findIndex((l) => l.id === id), k + 30, true, { grad }).sterne; return m / 5; };
  for (const id of ["a1", "b1", "i1", "k1"]) { const a = schnitt(id, 1), c = schnitt(id, 5); ok(a >= 2.4 && c <= 1.6, `${id}: Gemütlich ist gut zu schaffen (${a}), Legende richtig schwer (${c})`); }
  const s = K.standLesen({}), erg = (sterne) => ({ level: 0, sterne, grund: "ziel", art: "rennen", zeit: 60, tor: [], grad: K.grad(s) }); ok(K.grad(s) === 2, "Automatik beginnt bei Normal"); K.eintragen(s, erg(3)); const r2 = K.eintragen(s, erg(3)); ok(K.grad(s) === 3 && r2.grad.hoch, "nach zwei Siegen wird es schwerer"); for (let i = 0; i < 4; i++) K.eintragen(s, erg(0)); ok(K.grad(s) <= 2, "nach Pech wieder leichter"); for (let i = 0; i < 40; i++) K.eintragen(s, erg(0)); ok(s.auto === 1, "leichter als Gemütlich geht nicht");
  K.torSetzen(s, "grad:5"); K.eintragen(s, erg(3)); ok(K.grad(s) === 5 && s.auto === 1 && s.level.a1.g === 5, "fest eingestellt bleibt fest, die Krone wird gemerkt");
}
// ---------- Neue Fragearten ----------
{
  const q = quelle({ an: 1, bis: 20 }), r = K.zufall(9); let ja = 0;
  for (let i = 0; i < 300; i++) {
    const x = q(r, [], "spur"); ok(x.optionen.length === 3 && new Set(x.optionen).size === 3 && x.optionen[x.richtig] === (x.frage === String(x.id) ? "Bild" + x.id : String(x.id)), "Spurwahl: drei Antworten, eine stimmt");
    const y = q(r, [], "janein"), [z, b] = y.frage.split(" = "); ok(y.optionen.length === 2 && (y.richtig === 0) === (b === "Bild" + z), `Stimmt das: ${y.frage} ${y.richtig}`); if (y.richtig === 0) ja++;
    const k = q.koffer(r); ok(/^\d\d \d\d$/.test(k.code) && new Set(k.optionen).size === 4 && k.optionen[k.richtig] === k.code && k.ids.every((m) => m <= 20), "Koffer: vier verschiedene Codes, einer stimmt");
  }
  ok(ja > 100 && ja < 200, `Stimmt und stimmt nicht kommen etwa gleich oft (${ja})`);
  const rechnen = K.fragenQuelle(K.standLesen({ tor: { an: 1, thema: "rechnen" } }), { bilder, rechnen: "minus" }); ok(rechnen.koffer(r) === null && rechnen(r, [], "spur").optionen.length === 3, "Rechnen geht auch als Spurwahl, aber ohne Koffer");
  for (const [bahn, richtig] of [["richtig", true], ["falsch", false]]) for (const level of [0, 44]) {
    const s = Object.assign(neu(level, { tor: 1, form: "spur", frage: quelle({ an: 1, bis: 20 }) }), { sek: 2 }); s.verkehr = []; const t0 = s.torListe[0]; setze(s, t0 - 60); s.spieler.v = 230; KART.schritt(s, DT, {}); ok(!!s.spur && !s.frage && s.spur.ok === null, "Spurwahl: Frage kommt vor dem Tor, ohne anzuhalten");
    const x = bahn === "richtig" ? s.spur.richtig : (s.spur.richtig + 1) % 3, vor = s.t; setze(s, t0 - 3, s.spur.q[x]); for (let i = 0; i < 12; i++) KART.schritt(s, DT, {}); ok(s.torStat.length === 1 && s.torStat[0].ok === richtig && s.spieler.blitz > 0 === richtig && s.t > vor, `Spurwahl ${bahn}: ${richtig ? "Turbo" : "kein Turbo, keine Strafe"}`);
  }
  const mix = KART.neu(8, { level: 5, tor: 2, form: "mix", frage: quelle({ an: 2, bis: 20 }) }); ok(mix.torForm.length === mix.torListe.length && mix.torForm.every((f) => ["spur", "schranke", "janein"].includes(f)), "gemischt: jede Frage hat ihre Art"); ok(KART.neu(8, { level: 0, tor: 1, form: "koffer", frage: q }).torListe.length === 0, "nur Koffer: unterwegs keine Frage");
}
// ---------- Garage und Rennen des Tages ----------
{
  const s = K.standLesen({}); ok(!K.torSetzen(s, "wagen:keil") && K.torSetzen(s, "wagen:kart"), "gesperrte Autos lassen sich nicht wählen"); s.bonus = 30; ok(K.torSetzen(s, "wagen:keil") && s.tor.wagen === "keil", "mit genug Sternen schon");
  ok(K.WAGEN.every((w, i) => !i || w.ab > K.WAGEN[i - 1].ab) && K.WAGEN[K.WAGEN.length - 1].ab < 104 * 3, "alle Autos sind erreichbar"); ok(KART.neu(1, { level: 0, wagen: "keil" }).spieler.tempo > 1, "das Auto verändert die Fahrwerte");
  const a = K.tagesLevel(s, "2026-12-24"), b = K.tagesLevel(s, "2026-12-24"); ok(a.id === b.id && a.spiegel === b.spiegel && a.wetter === b.wetter && (a.nr <= 5 || a.nr >= 44), "Rennen des Tages: am selben Tag gleich, aus offenen Leveln"); ok(new Set(Array.from({ length: 20 }, (_, i) => K.tagesLevel(s, "2027-01-" + (i + 10)).id)).size > 3, "und jeden Tag anders");
  const e = { level: a.nr, tag: true, sterne: 1, grund: "ziel", art: a.art, zeit: 60, tor: [], grad: 2 }, vor = JSON.stringify(s.level); let r = K.eintragen(s, e, "2026-12-24"); ok(r.bonus && s.bonus === 31 && s.tag === "2026-12-24" && JSON.stringify(s.level) === vor && s.frei === 0, "Rennen des Tages gibt einen Garagenstern, ändert aber keine Level"); r = K.eintragen(s, e, "2026-12-24"); ok(!r.bonus && s.bonus === 31, "nur einmal am Tag");
  const alt = K.standLesen({ best: 900, siege: 4, frei: 12, level: { a1: { s: 3, z: 50.1, v: 0 } }, tor: { an: 1, thema: "bilder", bis: 50, sek: 3 }, zahlen: { 7: { r: 4, n: 9, t: 1.2 } } }); ok(alt.frei === 12 && alt.level.a1.s === 3 && alt.tor.an === 1 && alt.tor.bis === 50 && alt.tor.sek === 3 && alt.tor.form === "mix" && alt.tor.grad === 0 && alt.zahlen[7].r === 4, "Stand aus der letzten Version läuft unverändert weiter");
}

// ---------- Spielstand ----------
{
  const alt = K.standLesen({ best: 2400, runden: 12, siege: 3 }); ok(alt.best === 2400 && alt.runden === 12 && alt.siege === 3 && alt.frei === 3 && alt.tor.an === 0, "alter Stand: Rekord und Siege bleiben, je Sieg ist ein Level offen");
  ok(K.standLesen({ siege: 40 }).frei === 5, "sehr viele alte Siege öffnen den ganzen ersten Pokal");
  const k = K.standLesen({ best: "x", frei: 999, level: { a1: { s: 9, z: -4 }, quatsch: { s: 1 } }, tor: { an: 7, bis: 33, sek: 2 }, zahlen: { 5: { r: 99 }, 500: { r: 1 }, x: 1 } });
  ok(k.best === 0 && k.frei === 43 && k.level.a1.s === 3 && k.level.a1.z === 0 && !k.level.quatsch && k.tor.an === 0 && k.tor.bis === 20 && k.zahlen[5].r === 5 && !k.zahlen[500], "kaputte Werte werden repariert");
  ok(JSON.stringify(K.standLesen(JSON.parse(JSON.stringify(k)))) === JSON.stringify(k), "speichern und laden ändert nichts");
  const s = K.standLesen({}), erg = (level, sterne, mehr) => Object.assign({ level, sterne, grund: "ziel", art: "rennen", zeit: 60, tor: [] }, mehr);
  let r = K.eintragen(s, erg(0, 2, { tor: [{ id: 4, ok: true, sek: 1.2, schnell: true }, { id: 5, ok: false, sek: 3 }] })); ok(r.neuFrei.id === "a2" && s.frei === 1 && s.level.a1.s === 2 && s.zahlen[4].r === 2 && s.zahlen[5].r === 0, "Sterne öffnen das nächste Level, Zahlen werden gemerkt");
  r = K.eintragen(s, erg(0, 1)); ok(!r.neuFrei && s.frei === 1 && s.level.a1.s === 2, "schlechteres Ergebnis nimmt nichts weg");
  for (let i = 0; i < 3; i++) r = K.eintragen(s, erg(1, 0)); ok(r.trost && s.frei === 2, "nach drei Versuchen geht es trotzdem weiter");
  r = K.eintragen(s, erg(2, 0, { abbruch: true })); ok((s.level.a3 || {}).v === 0 && s.frei === 2, "Abbrechen zählt nicht als Versuch");
  ok(K.torSetzen(s, "bis:50") && s.tor.bis === 50 && !K.torSetzen(s, "bis:7") && !K.torSetzen(s, "constructor:1") && s.tor.bis === 50, "Zahlentor-Knöpfe");
  ok(K.offen(s, 44) && !K.offen(s, 45), "die Straßen-Welt beginnt unabhängig von der Kart-Welt"); r = K.eintragen(s, erg(44, 1)); ok(r.neuFrei.id === "i2" && s.freiS === 1 && s.frei === 2, "Fortschritt in der Straßen-Welt zählt für sich"); K.torSetzen(s, "alle:1"); ok(K.offen(s, 103), "alle Level lassen sich öffnen"); K.torSetzen(s, "alle:0");
  const strassen = K.auswahl({ stand: s, sperre: "", kosten: "", ding: "Knochen" }); ok((strassen.match(/class="ks-kachel/g) || []).length === 60 && !strassen.includes("undefined"), "Levelkarte der Straßen-Welt: 60 Kacheln"); K.torSetzen(s, "welt:kart");
  const html = K.auswahl({ stand: s, gewaehlt: 99, sperre: "", kosten: "1 Token", ding: "Knochen" }); ok((html.match(/class="ks-kachel/g) || []).length === 44 && (html.match(/class="ks-kachel zu/g) || []).length === 41, "Levelkarte der Kart-Welt: 44 Kacheln, gesperrte mit Schloss");
}
console.log(`Turbo Kart: ${n} Prüfungen, ${fehler} Fehler`);
process.exit(fehler ? 1 : 0);
