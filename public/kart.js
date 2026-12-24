// Turbo Kart: Spiellogik (läuft auch in Node, siehe tools/test-kart.mjs), Zahlentor, Levelauswahl und Steuerung.
// Gezeichnet wird in kart-bild.js (Straßen: kart-strasse-bild.js), Strecken und Level stehen in kart-strecken.js, kart-strassen.js, kart-reise.js und kart-welttour.js.
(function (root) {
  "use strict";
  const DATEN = root.LN_KART_DATEN || (typeof require === "function" ? (require("./kart-strecken.js"), require("./kart-strassen.js"), require("./kart-reise.js"), require("./kart-welttour.js"), root.LN_KART_DATEN) : null);
  const { STRECKEN, POKALE, LEVEL, ART, WAGEN } = DATEN;
  const PI2 = Math.PI * 2;

  function zufall(seed) {
    let s = seed >>> 0 || 1;
    return function () { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const winkel = (d) => { while (d > Math.PI) d -= PI2; while (d < -Math.PI) d += PI2; return d; };
  const grenze = (x, a, b) => Math.max(a, Math.min(b, x));

  // ================= Strecke aus den Daten bauen =================
  const STUECK = 6; // Abstand zweier Punkte der Mittellinie
  const gebaut = {};
  function glatt(P) { // Catmull-Rom durch die Punkte, dicht abgetastet
    const roh = [], m = P.length;
    for (let i = 0; i < m; i++) {
      const a = P[(i - 1 + m) % m], b = P[i], c = P[(i + 1) % m], d = P[(i + 2) % m];
      for (let k = 0; k < 40; k++) {
        const t = k / 40, t2 = t * t, t3 = t2 * t, r = [0, 0];
        for (let j = 0; j < 2; j++) r[j] = 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3);
        roh.push(r);
      }
    }
    return roh;
  }
  function gleichmaessig(roh, n) {
    const m = roh.length, lang = [0];
    for (let i = 1; i <= m; i++) { const a = roh[i - 1], b = roh[i % m]; lang.push(lang[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
    const gesamt = lang[m], N = n || Math.round(gesamt / STUECK), aus = [];
    let j = 0;
    for (let i = 0; i < N; i++) {
      const z = (i / N) * gesamt; while (lang[j + 1] < z) j++;
      const a = roh[j], b = roh[(j + 1) % m], f = (z - lang[j]) / (lang[j + 1] - lang[j] || 1);
      aus.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
    }
    return { p: aus, gesamt, N };
  }
  function weich(p, r) { // gleitender Mittelwert: macht zu enge Kurven runder
    const N = p.length;
    return p.map((_, i) => { let x = 0, y = 0; for (let k = -r; k <= r; k++) { const q = p[(i + k + N) % N]; x += q[0]; y += q[1]; } return [x / (2 * r + 1), y / (2 * r + 1)]; });
  }
  function baue(id, spiegel) {
    const key = id + (spiegel ? "-s" : "");
    if (gebaut[key]) return gebaut[key];
    const D = STRECKEN[id], W = D.welt, sg = spiegel ? -1 : 1;
    let g = gleichmaessig(glatt(D.punkte.map((p) => [((spiegel ? 100 - p[0] : p[0]) * W) / 100, (p[1] * W) / 100])));
    g = gleichmaessig(weich(weich(g.p, D.rund || 9), 7));
    const N = g.N, pts = g.p.map((q) => ({ x: q[0], y: q[1], w: 0 }));
    for (let i = 0; i < N; i++) { const a = pts[(i - 2 + N) % N], b = pts[(i + 2) % N]; pts[i].w = Math.atan2(b.y - a.y, b.x - a.x); }
    const krumm = pts.map((p, i) => Math.abs(winkel(pts[(i + 1) % N].w - p.w)));
    const idx = (f) => Math.round((((f % 1) + 1) % 1) * N) % N;
    // Rampen und Tore rücken auf das geradeste Stück in der Nähe
    const gerade = (f, vor, nach, spiel, meide) => {
      let best = idx(f), bw = Infinity; const r = Math.round(spiel * N);
      for (let d = -r; d <= r; d++) {
        const i = (idx(f) + d + N) % N; let sum = Math.abs(d) * 0.0004;
        for (let k = -vor; k <= nach; k++) sum += krumm[(i + k + N) % N];
        for (const m of meide || []) { const e = (i - m[0] + N) % N; if (e < m[1] || N - e < m[2]) sum += 50; }
        if (sum < bw) { bw = sum; best = i; }
      }
      return best;
    };
    const halb = new Float32Array(N).fill(D.halb);
    const S = { id, key, spiegel: !!spiegel, daten: D, welt: W, N, pts, halb, krumm, laenge: g.gesamt, g: 230 * (D.schwerkraft || 1) };
    const weit = D.schwerkraft ? 44 : 18;
    S.rampen = D.rampen.map((r) => ({ i: gerade(r.bei, 8, weit + 14, 0.03), q: r.seite * sg * D.halb * (1 - r.breit), b: D.halb * r.breit, loch: weit }));
    const sprung = S.rampen.map((r) => [r.i, weit + 30, 26]);
    S.tor = D.tor.map((f) => gerade(f, 14, 12, 0.03, sprung));
    S.turbo = D.turbo.map((t) => ({ i: gerade(t.bei, 4, 16, 0.02, sprung.map((m) => [m[0], m[1] - 14, 14])), q: t.seite * sg * D.halb * 0.42, b: t.seite ? 20 : 24 }));
    S.kisten = D.kisten.map((f) => gerade(f, 2, 4, 0.01, sprung.map((m) => [m[0], m[1] - 8, 6])));
    S.zonen = D.zonen.map((z) => { const s = (z.seite || 0) * sg; return Object.assign({}, z, { a: idx(z.von), l: Math.round((z.bis - z.von) * N), q0: s > 0 ? 0 : -D.halb, q1: s < 0 ? 0 : D.halb, kraft: (z.kraft || 0) * sg }); });
    for (const z of S.zonen) if (z.typ === "eng") for (let k = -14; k <= z.l + 14; k++) { const i = (z.a + k + N) % N, u = k < 0 ? 1 + k / 14 : k > z.l ? 1 - (k - z.l) / 14 : 1; halb[i] = D.halb + (z.halb - D.halb) * grenze(u, 0, 1); }
    S.hind = D.hindernisse.map((h) => Object.assign({ n: 1, phase: 0 }, h, h.typ === "laengs" ? { a: idx(h.von), l: Math.round((h.bis - h.von) * N) } : { a: idx(h.bei) }, { seite: (h.seite || 0) * sg }));
    // Sammelstücke: Fünferreihen in weichen Bögen, über jeder Rampe ein Bogen in der Luft
    S.reihen = [];
    const frei = (i) => !sprung.some((m) => { const e = (i - m[0] + N) % N; return e < m[1] || N - e < 12; });
    for (let k = 0; k < 9; k++) { const i = idx(0.035 + k / 9); if (frei(i) && frei(i + 20)) S.reihen.push({ i, q: Math.sin(k * 2.4 + 0.6) * 0.5 * sg, bogen: k % 3 === 2 ? 0.5 : 0, n: 5 }); }
    // Höhe der Straße: e Höhe, st Steigung, kr Krümmung nach oben oder unten (Kuppe: negativ), ks Kurve nach links oder rechts
    S.e = new Float32Array(N); S.st = new Float32Array(N); S.kr = new Float32Array(N); S.ks = new Float32Array(N); S.strasse = !!D.strasse; S.vm = 240 * (D.tempoMax || 1);
    for (let i = 0; i < N; i++) S.ks[i] = winkel(pts[(i + 4) % N].w - pts[(i - 4 + N) % N].w) / (8 * STUECK);
    if (D.hoehen) {
      const P = D.hoehen, roh = [];
      for (let i = 0; i < N; i++) { const f = i / N; let k = P.length - 1; while (k > 0 && P[k][0] > f) k--; const a = P[k], b = P[(k + 1) % P.length], u = (f - a[0]) / ((b[0] <= a[0] ? b[0] + 1 : b[0]) - a[0]); roh.push(a[1] + (b[1] - a[1]) * (1 - Math.cos(Math.PI * u)) / 2); }
      const mit = (x, q) => x.map((_, i) => { let m = 0; for (let k = -q; k <= q; k++) m += x[(i + k + N) % N]; return m / (2 * q + 1); }), gl = mit(mit(roh, 14), 10);
      S.kuppen = D.kuppen.map((f) => gerade(f, 12, 40, 0.02, sprung));
      for (const m of S.kuppen) for (let k = -60; k <= 60; k++) gl[(m + k + N) % N] += 25 * Math.exp((-k * k) / (2 * 14 * 14));
      const tief = Math.min.apply(null, gl); for (let i = 0; i < N; i++) S.e[i] = gl[i] - tief;
      for (let i = 0; i < N; i++) { S.st[i] = (S.e[(i + 2) % N] - S.e[(i - 2 + N) % N]) / (4 * STUECK); S.kr[i] = (S.e[(i + 4) % N] - 2 * S.e[i] + S.e[(i - 4 + N) % N]) / (16 * STUECK * STUECK); }
    }
    const strecke = (l) => (l || []).map((b) => ({ a: idx(b[0]), l: Math.round((b[1] - b[0]) * N) }));
    S.tunnel = strecke(D.tunnel); S.bruecke = strecke(D.bruecke); S.blitzer = (D.blitzer || []).map(idx);
    // Umriss für Übersicht und Levelkarten
    S.karte = pts.filter((_, i) => i % 8 === 0).map((p) => [p.x / W, p.y / W]);
    gebaut[key] = S;
    return S;
  }
  const normale = (p) => [-Math.sin(p.w), Math.cos(p.w)];
  function ort(S, i, q) { const p = S.pts[((Math.round(i) % S.N) + S.N) % S.N], n = normale(p); return { x: p.x + n[0] * q, y: p.y + n[1] * q, w: p.w, e: S.e[((Math.round(i) % S.N) + S.N) % S.N] }; }
  // Wie ort, aber auch zwischen zwei Punkten: für Autos, die gleichmäßig rollen
  function ortGenau(S, i, q) { const u = Math.floor(i), f = i - u, a = ort(S, u, q), b = ort(S, u + 1, q); return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, w: a.w + winkel(b.w - a.w) * f, e: a.e + (b.e - a.e) * f }; }
  // Nächster Punkt der Mittellinie in einem Fenster um den letzten bekannten: Abkürzen über die Wiese zählt nicht
  function naechster(S, x, y, start, vor, zurueck) {
    let best = start, bd = Infinity;
    for (let k = -zurueck; k <= vor; k++) { const i = (start + k + S.N) % S.N, p = S.pts[i], d = (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y); if (d < bd) { bd = d; best = i; } }
    const p = S.pts[best], n = normale(p);
    return { i: best, d: Math.sqrt(bd), q: (x - p.x) * n[0] + (y - p.y) * n[1] };
  }
  const dazwischen = (S, i, a, l) => ((i - a + S.N) % S.N) <= l;

  // ================= Rennen =================
  // Schwierigkeit: tempo der Gegner, lo/hi: wie stark sie auf dich warten oder aufholen, ziel: Zielwerte, zeit: Zeitgrenzen
  // nitro: alle so viele Sekunden zündet ein Gegner, der hinter dir liegt, selbst Nitro (0: nie), etappe: Zeit je Etappentor, sturm: Tempo der Sturmfront
  const GRADE = [null,
    { name: "Gemütlich", tempo: 0.94, lo: 0.8, hi: 1.09, ziel: 0.88, zeit: 1.05, punkte: 0.8, nitro: 0, etappe: 1.36, sturm: 0.8 },
    { name: "Normal", tempo: 1.03, lo: 0.82, hi: 1.1, ziel: 1.04, zeit: 0.97, punkte: 1, nitro: 0, etappe: 1.18, sturm: 0.87 },
    { name: "Schwer", tempo: 1.1, lo: 0.9, hi: 1.14, ziel: 1.18, zeit: 0.93, punkte: 1.25, nitro: 20, etappe: 1.05, sturm: 0.95 },
    { name: "Profi", tempo: 1.165, lo: 0.94, hi: 1.165, ziel: 1.29, zeit: 0.89, punkte: 1.5, nitro: 17, etappe: 0.96, sturm: 1.03 },
    { name: "Legende", tempo: 1.24, lo: 0.975, hi: 1.2, ziel: 1.4, zeit: 0.86, punkte: 2, nitro: 13, etappe: 0.9, sturm: 1.1 }];
  const kmh = (v) => Math.round(v * 0.78);
  const ITEMS = { turbo: "Turbo!", pfuetze: "Matschpfütze!", schild: "Seifenblase!", magnet: "Magnet!", konfetti: "Konfetti!" };
  const KART = {
    VMAX: 240, ZEITLIMIT: 5 * 60 * 1000,
    GEGNER: [{ name: "Katze", tier: "katze", farbe: "#ff5fa2", tempo: 0.8 }, { name: "Fuchs", tier: "fuchs", farbe: "#f2773a", tempo: 0.775 }, { name: "Hase", tier: "hase", farbe: "#5aa9ff", tempo: 0.75 }],
    DACHS: { name: "Frechdachs", tier: "dachs", farbe: "#2fb58f", tempo: 0.86 },
    baue, ort, naechster,
    // opt: { level: Nummer, gegner: drei Fahrer, siege: so oft hier schon gewonnen, tempo: Faktor für die Gegner, tor: 0, 1 oder 2 Fragen pro Runde, frage: Funktion, die eine Frage liefert }
    neu(seed, opt) {
      opt = opt || {};
      const L = opt.L || LEVEL[opt.level || 0], S = baue(L.strecke, L.spiegel), rng = zufall(seed), N = S.N;
      const grad = opt.grad || 2, G = GRADE[grad];
      const stufe = L.nr >= 84 ? 0.52 + (0.33 * (L.nr - 84)) / 19 : L.nr >= 64 ? 0.5 + (0.34 * (L.nr - 64)) / 19 : L.nr >= 44 ? 0.36 + (0.4 * (L.nr - 44)) / 19 : L.nr < 24 ? L.nr / 23 : 0.62 + (0.38 * (L.nr - 24)) / 19; // die neuen Pokale beginnen wieder etwas leichter
      const extra = (0.96 + 0.2 * stufe + (L.finale ? 0.03 : 0) + 0.02 * Math.min(3, opt.siege || 0)) * (opt.tempo || 1) * (S.daten.tempo || 1) * G.tempo * (grad <= 2 && (L.nr < 4 || (L.nr >= 44 && L.nr < 48)) ? 0.965 : 1); // die ersten Level jeder Welt bleiben auf den leichten Stufen freundlich
      const s = { S, L, art: L.art, runden: L.runden || ART[L.art].runden, rng, grad, G, vm: S.vm, wetter: L.wetter || S.daten.wetter || "",
        verkehr: [], ueberholt: 0, knapp: 0, blitz: [], sturm: null, erwischt: 0, raus: [], spur: null, torForm: [], t: -3, fahrer: [], punkte: 0, vorbei: false, zeitUm: false, grund: "", platz: 1, zielZeit: 0, knochenZahl: 0, wert: 0, sterne: 0,
        meldung: "", meldungBis: 0, pfuetzen: [], fx: [], toene: [], gefangen: 0, etappen: [], rest: 0, luftzeit: 0, flug: 0, sprung: 0, boss: null, frage: null, holeFrage: opt.frage || null, torListe: [], torNr: 0, torStat: [], schranke: null, wackel: 0, hind: S.hind, tore: [], getroffen: 0, kugeln: L.art === "eis" ? 5 : 0 };
      const setze = (g, reihe, seite, extraFelder) => {
        const i = (N - 7 - reihe * 7 + N * 2) % N, p = ort(S, i, seite * S.daten.halb * 0.36);
        s.fahrer.push(Object.assign({ name: g.name, tier: g.tier || "hund", farbe: g.farbe || "#7b6cff", haar: g.haar, haut: g.haut, frisur: g.frisur, tempo: 1, spieler: false,
          x: p.x, y: p.y, w: p.w, vw: p.w, v: 0, lenk: 0, idx: i, q: 0, fs: i - N, runde: 0, ziel: null, knochen: 0, item: null, h: 0, vh: 0, luft: 0,
          turbo: 0, blitz: 0, schleudern: 0, gras: 0, langsam: 0, schild: 0, magnet: 0, immun: 0, drift: 0, driftR: 0, driftP: 0, nass: 0, bahn: 0, weich: null, nitro: 0, sog: 0, e: 0, laengs: 0, lenkF: 1, nitroF: 1, wagen: g.wagen || (S.strasse ? ["flitzer", "keil", "stachel"][s.fahrer.length % 3] : "kart"), wackel: rng() * 6.28 }, extraFelder));
        return s.fahrer[s.fahrer.length - 1];
      };
      const liste = opt.gegner && opt.gegner.length === 3 ? opt.gegner.map((g, i) => Object.assign({ tempo: KART.GEGNER[i].tempo }, g)) : KART.GEGNER;
      const mitGegnern = L.art === "rennen" || L.art === "sammeln" || L.art === "ko" || L.art === "duell";
      if (L.art === "duell") s.boss = setze(Object.assign({ name: "Kater Karacho", tier: "katze", farbe: "#2f2b45", wagen: "keil" }, L.boss), 0, 1, { tempo: 0.83 * extra, boss: true, naechstesNitro: 7 });
      else if (mitGegnern) [[0, -1], [0, 1], [1, 1]].forEach((pl, k) => setze(liste[k], pl[0], pl[1], { tempo: liste[k].tempo * (L.art === "sammeln" ? 0.95 : extra) }));
      if (L.art === "fangen") { const d = setze(KART.DACHS, 0, 0, { tempo: (0.8 + 0.06 * stufe) * (0.3 + 0.7 * G.tempo) * (S.strasse ? 0.9 : 1), dachs: true }); const p = ort(S, 34, 0); Object.assign(d, { x: p.x, y: p.y, w: p.w, vw: p.w, idx: 34, fs: 34 }); s.dachs = d; }
      s.spieler = setze({ name: "Du" }, 1, mitGegnern ? -1 : 0, { spieler: true });
      const WG = WAGEN.find((w) => w.id === opt.wagen) || WAGEN[0]; Object.assign(s.spieler, { wagen: WG.id, tempo: WG.tempo, lenkF: WG.lenk, nitroF: WG.nitro });
      // Verkehr: jede Spur hat ihr eigenes Tempo, damit die Autos nicht ineinanderfahren
      if (S.strasse && S.daten.verkehr) {
        const V = S.daten.verkehr, H = S.daten.halb, n = Math.max(3, Math.round(V.n * (L.art === "ueberholen" ? 1.35 : L.art === "blitzer" || L.art === "zeit" || L.art === "etappe" || L.art === "duell" ? 0.7 : L.art === "slalom" || L.art === "fangen" || L.art === "flug" ? 0.5 : 1) + (grad - 2) * 1.2)), spuren = V.gegen ? [0.27, -0.27, 0.73, -0.73] : [0.24, -0.24, 0.73, -0.73];
        for (let k = 0; k < n; k++) { const u = spuren[k % 4], dir = V.gegen && u < 0 ? -1 : 1, art = V.arten && k % 2 === 0 ? V.arten[(k / 2) % V.arten.length]  : rng() < 0.62 ? "pkw" + Math.floor(rng() * 5) : ["transporter", "laster", "bus"][Math.floor(rng() * 3)], lang = art === "laster" || art === "bus" || art === "raumfaehre"; s.verkehr.push({ i: (60 + ((k + rng() * 0.5) * (N - 80)) / n) % N, q: u * H, dir, v: s.vm * (dir < 0 ? 0.3 : 0.38 + 0.05 * (k % 4)), art, l: lang ? 17 : 11, b: lang ? 10 : 8, du: 0, hit: false }); }
      }
      if (L.art === "blitzer") for (let r = 0; r < s.runden; r++) for (const i of S.blitzer.slice().sort((a, b) => a - b)) s.blitz.push({ fs: r * N + i, i, v: 0 });
      // Etappenjagd: vier Tore pro Runde, jedes gibt neue Zeit. Die Uhr steht im Zahlentor still.
      if (L.art === "etappe") { const n = 4 * s.runden; s.etappe = (S.laenge / 4 / S.vm) * G.etappe; s.rest = s.etappe + 5; for (let k = 1; k <= n; k++) s.etappen.push({ fs: Math.round((k * N) / 4), i: Math.round((k * N) / 4) % N, ok: false }); }
      if (L.art === "sturm") s.sturm = { fs: -95 };
      // Überraschungspakete, je drei nebeneinander
      s.kisten = [];
      for (const i of S.kisten) for (const u of [-0.52, 0, 0.52]) s.kisten.push(Object.assign(ort(S, i, u * S.halb[i]), { weg: 0 }));
      s.knochen = [];
      const lege = (i, q, h, gold) => s.knochen.push(Object.assign(ort(S, i, q), { h: h || 0, gold: !!gold, weg: 0 }));
      const mehr = L.art === "sammeln";
      S.reihen.forEach((r, k) => {
        for (let j = 0; j < r.n; j++) lege(r.i + j * 5, (r.q + r.bogen * Math.sin((j / (r.n - 1)) * Math.PI)) * S.halb[(r.i + j * 5) % N] * 0.9);
        if (mehr) { for (let j = 0; j < 4; j++) lege(r.i + 32 + j * 5, -r.q * S.halb[(r.i + 32 + j * 5) % N] * 0.9); if (k % 2 === 0) lege(r.i + 27, (k % 4 ? 0.86 : -0.86) * S.halb[(r.i + 27) % N], 0, true); }
      });
      for (const r of S.rampen) for (let j = 0; j < 4; j++) { const u = (j + 1) / 5; lege(r.i + 2 + u * (r.loch + 6), r.q, 6 + Math.sin(u * Math.PI) * (S.daten.schwerkraft ? 22 : 10), mehr && j === 2); }
      // Zahlentor: höchstens zweimal pro Runde, nie direkt nach dem Start
      if (opt.tor && s.holeFrage) {
        const spaet = S.tor.slice().sort((a, b) => b - a), nehme = opt.tor > 1 ? S.tor.slice() : [spaet[0]];
        for (let r = 0; r < s.runden; r++) for (const i of nehme) if (r > 0 || i > N * 0.12) s.torListe.push(r * N + i);
        s.torListe.sort((a, b) => a - b);
        s.torForm = s.torListe.map(() => (opt.form === "mix" ? ["spur", "schranke", "janein", "spur"][Math.floor(rng() * 4)] : opt.form === "koffer" || !opt.form ? "schranke" : opt.form));
        if (opt.form === "koffer") { s.torListe = []; s.torForm = []; }
      }
      // Slalom: Fahnentore abwechselnd links und rechts, nie an einer Rampe
      if (L.art === "slalom") {
        const jeRunde = []; for (let i = 40, k = 0; i < N - 30; i += 46) { if (S.rampen.some((r) => { const e = (i - r.i + N) % N; return e < r.loch + 26 || N - e < 22; })) continue; jeRunde.push({ i, q: (k++ % 2 ? 1 : -1) * (0.3 + 0.24 * rng()) * S.halb[i] }); }
        for (let r = 0; r < s.runden; r++) for (const g of jeRunde) s.tore.push({ i: g.i, q: r % 2 ? -g.q : g.q, fs: r * N + g.i, b: 20, ok: null });
      }
      // Eis-Lieferung: zusätzliche Hindernisse aus derselben Welt
      if (L.art === "eis") { const quer = S.hind.filter((h) => h.typ === "quer" || h.typ === "kreis"), dazu = []; for (let k = 0; k < 3 + grad; k++) { const h = quer[k % quer.length], i = Math.round((0.12 + k * 0.17) * N) % N; if (S.rampen.every((r) => { const e = (i - r.i + N) % N; return e > r.loch + 16 && N - e > 12; }) && S.hind.every((x) => Math.abs(x.a - i) > 24)) dazu.push(Object.assign({}, h, { typ: "quer", n: 1, a: i, takt: 5 + (k % 3), phase: k * 0.37 })); } s.hind = S.hind.concat(dazu); }
      s.par = (S.laenge * s.runden) / s.vm;
      s.platz = KART.platzVon(s, s.spieler);
      return s;
    },
    wechselGruen(s, z) { return Math.max(0, s.t) % z.takt < z.takt / 2; },
    zielPunkt(s, f, voraus) { const i = (f.idx + voraus) % s.S.N; return ort(s.S, i, f.bahn * s.S.halb[i]); },
    lenkNach(f, z) { return grenze(winkel(Math.atan2(z.y - f.y, z.x - f.x) - f.w) * 2.6, -1, 1); },
    platzVon(s, f) { return 1 + s.fahrer.filter((x) => x !== f && !x.dachs && (x.ziel != null && (f.ziel == null || x.ziel < f.ziel) || (x.ziel == null && f.ziel == null && x.fs > f.fs))).length; },
    kmh, GRADE,
    melde(s, text, dauer) { s.meldung = text; s.meldungBis = s.t + (dauer || 1.2); },
    ton(s, name) { if (s.toene.length < 8) s.toene.push(name); },
    funken(s, x, y, h, farben, n, kraft) {
      if (s.fx.length > 160) return;
      let e = 0, nah = Infinity; for (const f of s.fahrer) { const d = (f.x - x) * (f.x - x) + (f.y - y) * (f.y - y); if (d < nah) { nah = d; e = f.e; } }
      for (let i = 0; i < n; i++) { const w = Math.random() * PI2, v = (0.4 + Math.random()) * (kraft || 40); s.fx.push({ x, y, e, h: h || 1, vx: Math.cos(w) * v, vy: Math.sin(w) * v, vh: 20 + Math.random() * (kraft || 40), leb: 0.5 + Math.random() * 0.5, farbe: farben[i % farben.length], r: 1 + Math.random() * 1.2 }); }
    },
    // Wo ist ein Hindernis gerade? Gibt eine Liste von Orten zurück
    hindernisOrte(s, h) {
      const S = s.S, t = Math.max(0, s.t), aus = [];
      if (h.typ === "quer") {
        for (let k = 0; k < h.n; k++) {
        const u = ((t / h.takt + h.phase - k * (h.abstand || 0)) % 1 + 1) % 1, dreieck = u < 0.5 ? 4 * u - 1 : 3 - 4 * u, H = S.halb[h.a] * 0.86;
        const o = ort(S, h.a, dreieck * H); o.dreh = (u < 0.5 ? 1 : -1) * t * 5; o.richtung = u < 0.5 ? 1 : -1; o.h = h.art === "frosch" ? Math.abs(Math.sin(t * 5)) * 7 : h.art === "gelee" ? Math.abs(Math.sin(t * 4)) * 3 : h.art === "qualle" || h.art === "geist" ? 4 + Math.sin(t * 2.4) * 3 : h.art === "fledermaus" ? 7 + Math.sin(t * 6 + k) * 3 : h.art === "ball" ? Math.abs(Math.sin(t * 4)) * 12 : h.art === "gewitter" ? 5 : 0; o.r = h.art === "wagen" || h.art === "rover" || h.art === "lore" ? 17 : h.art === "huhn" ? 11 : 14; o.nr = k; aus.push(o);
        }
      } else if (h.typ === "kreis") {
        const m = ort(S, h.a, h.seite * S.halb[h.a]);
        for (let k = 0; k < h.n; k++) { const w = (t / h.takt + k / h.n) * PI2; aus.push({ x: m.x + Math.cos(w) * h.radius, y: m.y + Math.sin(w) * h.radius, w: m.w, e: m.e, h: 0, r: 12, richtung: 1, dreh: 0, nr: k }); }
      } else if (h.typ === "feder") {
        aus.push(Object.assign(ort(S, h.a, h.seite * S.halb[h.a]), { h: 0, r: 17, richtung: 1, dreh: 0 }));
      } else if (h.typ === "laengs") {
        for (let k = 0; k < h.n; k++) { const weg = ((t * h.tempo) / STUECK + (k * h.l) / h.n) % h.l, o = ort(S, h.a + h.l - weg, Math.sin(t * 0.8 + k * 2.1) * S.halb[h.a] * 0.6); o.dreh = -t * 6; o.richtung = 1; o.h = 0; o.r = 15; aus.push(o); }
      } else {
        const u = ((t / h.takt + h.phase) % 1 + 1) % 1, an = h.an / h.takt, o = ort(S, h.a, h.seite * S.halb[h.a]);
        o.aktiv = u < an; o.warnt = u > 1 - 0.9 / h.takt; o.anteil = u / an; o.r = h.r || 20; o.h = 0; aus.push(o);
      }
      return aus;
    },
    zufallsItem(s, f) {
      if (["zeit", "blitzer", "sturm", "etappe", "flug"].indexOf(s.art) >= 0 || f.boss) return "turbo";
      const r = s.rng();
      if (!f.spieler) return r < 0.55 ? "turbo" : r < 0.8 ? "pfuetze" : "schild";
      if (s.art === "sammeln") return r < 0.55 ? "magnet" : r < 0.85 ? "turbo" : "schild";
      if (s.art === "fangen") return r < 0.7 ? "turbo" : r < 0.9 ? "schild" : "konfetti";
      const p = KART.platzVon(s, f);
      if (p === 1) return r < 0.35 ? "pfuetze" : r < 0.65 ? "schild" : r < 0.85 ? "magnet" : "turbo";
      return r < 0.45 ? "turbo" : r < 0.68 ? "konfetti" : r < 0.84 ? "schild" : r < 0.94 ? "magnet" : "pfuetze";
    },
    benutzeItem(s, f) {
      if (!f.item || f.ziel != null) return;
      if (f.item === "turbo") { f.turbo = 1.4; if (f.spieler) KART.ton(s, "turbo"); }
      else if (f.item === "pfuetze") { s.pfuetzen.push({ e: f.e, x: f.x - Math.cos(f.w) * 22, y: f.y - Math.sin(f.w) * 22, t: s.t, von: f }); if (f.spieler) KART.ton(s, "platsch"); }
      else if (f.item === "schild") { f.schild = 8; if (f.spieler) KART.ton(s, "schild"); }
      else if (f.item === "magnet") { f.magnet = 7; if (f.spieler) KART.ton(s, "schild"); }
      else {
        let n = 0;
        for (const g of s.fahrer) if (g !== f && g.fs > f.fs && g.fs - f.fs < 70) { g.langsam = 1.8; n++; KART.funken(s, g.x, g.y, 14, ["#ffd166", "#ff5fa2", "#5fddbe", "#7b6cff"], 16, 45); }
        KART.funken(s, f.x + Math.cos(f.w) * 25, f.y + Math.sin(f.w) * 25, 10, ["#ffd166", "#ff5fa2", "#5fddbe", "#7b6cff"], 26, 70);
        if (f.spieler) { KART.ton(s, "konfetti"); KART.melde(s, n ? "Volltreffer!" : "Konfetti!"); }
      }
      f.item = null;
    },
    // Nitro (nur auf den Straßen): sammelt sich beim Driften, im Windschatten, nach Sprüngen und wenn es knapp wird
    nitroPlus(s, f, n) { if (!s.S.strasse || !f.spieler) return; const vor = f.nitro; f.nitro = Math.min(1, f.nitro + n); if (vor < 0.3 && f.nitro >= 0.3) KART.ton(s, "nitrobereit"); },
    zuendeNitro(s, f) { if (f.nitro < 0.3) return false; f.blitz = f.nitro * 2.6 * f.nitroF; f.turbo = Math.max(f.turbo, f.blitz); f.nitro = 0; KART.ton(s, "nitro"); KART.melde(s, "Nitro!", 0.9); return true; },
    // Treffer: die Seifenblase fängt ihn ab, danach ist man kurz geschützt. Kein Stillstand, nur ein Dreher.
    treffer(s, f, text) {
      if (f.immun > 0 || f.ziel != null) return false;
      if (f.schild > 0) { f.schild = 0; f.immun = 1.2; if (f.spieler) { KART.melde(s, "Blase geplatzt!"); KART.ton(s, "plopp"); } return false; }
      if (f.spieler && s.kugeln > 0) { s.kugeln--; text = s.kugeln ? `Platsch! Noch ${s.kugeln}` : "Alles geschmolzen!"; KART.funken(s, f.x, f.y, 22, ["#ff9ccb", "#fff3cf", "#9be8d0"], 12, 40); }
      f.schleudern = 0.75; f.immun = 2.4; f.drift = 0; f.knochen = Math.max(0, f.knochen - 2);
      KART.funken(s, f.x, f.y, 6, ["#ffffff", "#ffd166"], 8, 40);
      if (f.spieler) { KART.melde(s, text); KART.ton(s, "treffer"); s.wackel = 0.35; }
      return true;
    },

    // ---------- Zahlentor ----------
    torOffen(s) { return s.torNr < s.torListe.length ? s.torListe[s.torNr] : null; },
    startFrage(s) {
      const f = s.holeFrage(s.rng, s.torStat, s.torForm[s.torNr] || "schranke"); s.torNr++;
      if (!f) return;
      s.frage = Object.assign({ phase: "stopp", rest: 0.45, sek: 0, wahl: -1 }, f); s.schranke = { fs: s.torListe[s.torNr - 1], auf: 0 };
      KART.ton(s, "schranke");
    },
    // wahl: Nummer der Antwort oder -1 für «weiß nicht», sek: gemessene Zeit, grenzeSek: bis hier gibt es Turbo
    antworte(s, wahl, sek, grenzeSek) {
      const f = s.frage; if (!f || f.phase !== "frage") return null;
      const g = grenzeSek || 2, ok = wahl === f.richtig, schnell = ok && sek < g;
      f.phase = "antwort"; f.wahl = wahl; f.sek = sek; f.ok = ok; f.schnell = schnell; f.super = schnell && sek < g * 0.6; f.rest = ok ? 0.75 : 2;
      s.torStat.push({ id: f.id, ok, sek, schnell });
      KART.ton(s, schnell ? "blitz" : ok ? "richtig" : "weiter");
      return f;
    },
    belohne(s, sup) {
      const sp = s.spieler; sp.blitz = sup ? 3 : 2.1; sp.turbo = Math.max(sp.turbo, sp.blitz); KART.nitroPlus(s, sp, 0.25);
      KART.melde(s, sup ? "Super-Blitz!" : "Blitz-Turbo!", 1.4); KART.ton(s, "turbo"); KART.funken(s, sp.x, sp.y, 8, ["#7df9ff", "#ffffff", "#ffd166"], 24, 60);
    },
    // Spurwahl: Die Frage kommt während der Fahrt, drei Bögen über der Straße tragen die Antworten. Wer unter dem richtigen durchfährt, bekommt den Turbo.
    spurSchritt(s) {
      const sp = s.spieler, p = s.spur;
      if (p) {
        if (p.ok === null && sp.fs >= p.fs) {
          let b = 0; p.q.forEach((q, i) => { if (Math.abs(q - sp.q) < Math.abs(p.q[b] - sp.q)) b = i; });
          p.ok = b === p.richtig; p.wahl = b; p.bis = s.t + (p.ok ? 1.1 : 2.4); s.torStat.push({ id: p.id, ok: p.ok, sek: Math.round((s.t - p.seit) * 10) / 10, schnell: p.ok });
          if (p.ok) { KART.ton(s, "blitz"); KART.belohne(s, false); } else KART.ton(s, "weiter");
        }
        if (p.ok !== null && s.t > p.bis) s.spur = null;
        return;
      }
      const tor = KART.torOffen(s); if (tor == null || s.torForm[s.torNr] !== "spur") return;
      if (sp.fs < tor - grenze(((s.sek + 1.7) * Math.max(150, sp.v)) / STUECK, 70, 190)) return;
      const f = s.holeFrage(s.rng, s.torStat, "spur"), H = s.S.halb[tor % s.S.N]; s.torNr++;
      if (f) { s.spur = Object.assign({}, f, { fs: tor, i: tor % s.S.N, q: [-0.66 * H, 0, 0.66 * H], seit: s.t, ok: null, wahl: -1, bis: 0 }); KART.ton(s, "schranke"); }
    },
    frageSchritt(s, dt) {
      const f = s.frage;
      if (f.phase === "stopp") { f.rest -= dt; if (f.rest <= 0) f.phase = "frage"; return Math.max(0, f.rest / 0.45) * 0.7; }
      if (f.phase === "antwort") {
        f.rest -= dt; if (s.schranke) s.schranke.auf = Math.min(1, s.schranke.auf + dt * 2.5);
        if (f.rest <= 0) {
          s.frage = null; s.spieler.immun = Math.max(s.spieler.immun, 1);
          if (f.schnell) KART.belohne(s, f.super);
        }
      }
      return 0;
    },

    // ---------- Ein Schritt; eingabe: { richtung, item } ----------
    schritt(s, dt, eingabe) {
      if (s.vorbei) return;
      if (s.frage) { const k = KART.frageSchritt(s, dt); if (k <= 0) return; dt *= k; } // am Tor steht alles, auch die Uhr
      const vorT = s.t; s.t += dt;
      if (s.schranke) { s.schranke.auf = Math.min(1, s.schranke.auf + dt * 3); if (s.spieler.fs > s.schranke.fs + 30) s.schranke = null; }
      if (s.t < 0) { if (Math.ceil(-s.t) !== Math.ceil(-vorT) || vorT === -3) KART.ton(s, "tick"); return; }
      if (vorT < 0) KART.ton(s, "los");
      const sp = s.spieler;
      if (s.fertig == null && s.t * 1000 >= KART.ZEITLIMIT) { s.zeitUm = true; s.grund = "zeit"; KART.fertig(s); }
      if (s.fertig != null && s.t > s.fertig + 2.4) { s.vorbei = true; return; }
      if (s.wackel > 0) s.wackel -= dt;
      const orte = s.hind.map((h) => [h, KART.hindernisOrte(s, h)]);
      for (const v of s.verkehr) { v.i = (((v.i + (v.dir * v.v * dt) / STUECK) % s.S.N) + s.S.N) % s.S.N; Object.assign(v, ortGenau(s.S, v.i, v.q)); }
      for (const f of s.fahrer) KART.fahre(s, f, dt, f.spieler ? eingabe || {} : null, orte);
      s.pfuetzen = s.pfuetzen.filter((p) => !p.weg && s.t - p.t < 25);
      for (const p of s.fx) { p.leb -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.h += p.vh * dt; p.vh -= 130 * dt; if (p.h < 0) { p.h = 0; p.vx *= 0.5; p.vy *= 0.5; } }
      s.fx = s.fx.filter((p) => p.leb > 0);
      // Zusammenstöße: auseinanderschieben, Dachs fangen
      for (let a = 0; a < s.fahrer.length; a++) for (let b = a + 1; b < s.fahrer.length; b++) {
        const A = s.fahrer[a], B = s.fahrer[b], dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy);
        if (s.dachs && s.fertig == null && (A.dachs || B.dachs) && d < 24 && s.dachs.immun <= 0) KART.gefangen(s);
        if (d > 0 && d < 16 && Math.abs(A.h - B.h) < 10) { const k = (16 - d) / 2 / d; A.x -= dx * k; A.y -= dy * k; B.x += dx * k; B.y += dy * k; A.v *= 0.99; B.v *= 0.99; }
      }
      if (s.fertig == null) {
        for (const g of s.tore) if (g.ok === null && sp.fs >= g.fs) { g.ok = sp.fs < g.fs + 12 && Math.abs(sp.q - g.q) < g.b; if (g.ok) { s.getroffen++; sp.turbo = Math.max(sp.turbo, 0.4); KART.ton(s, "gold"); KART.funken(s, sp.x, sp.y, 10, ["#ffd166", "#5fddbe"], 8, 36); } }
        s.platz = KART.platzVon(s, sp); s.punkte = KART.punkteFuer(s);
        for (const b of s.blitz) if (!b.v && sp.fs >= b.fs) { b.v = kmh(sp.v); KART.ton(s, "foto"); KART.melde(s, `📸 ${b.v} km/h`, 1.5); s.blitzlicht = s.t; }
        if (s.art === "etappe") {
          s.rest -= dt; const e = s.etappen.find((x) => !x.ok);
          if (e && sp.fs >= e.fs) { e.ok = true; if (e !== s.etappen[s.etappen.length - 1]) { s.rest += s.etappe; KART.melde(s, `+${s.etappe.toFixed(0)} Sekunden!`, 1.4); KART.ton(s, "gold"); KART.funken(s, sp.x, sp.y, 12, ["#ffd166", "#5fddbe", "#ffffff"], 14, 48); } }
          else if (s.rest <= 0) { s.rest = 0; s.grund = "zeit"; s.zeitUm = true; KART.fertig(s); return; }
        }
        // Flugshow: Zeit in der Luft zählt, sobald man wirklich fliegt
        if (s.art === "flug") {
          if (sp.h > 0) s.sprung += dt;
          else { if (s.sprung > 0.35) { s.flug++; s.luftzeit += s.sprung; KART.melde(s, `${s.sprung.toFixed(1).replace(".", ",")} s geflogen!`, 1.2); KART.ton(s, "gold"); KART.nitroPlus(s, sp, 0.14); } s.sprung = 0; }
        }
        if (s.boss && s.boss.ziel == null && s.t > s.boss.naechstesNitro) { s.boss.turbo = 1.3; s.boss.blitz = 1.3; s.boss.naechstesNitro = s.t + 12 - 1.2 * s.grad; if (Math.abs(s.boss.fs - sp.fs) < 60) { KART.melde(s, `${s.boss.name} zündet Nitro!`, 1.1); KART.ton(s, "turbo"); } }
        // Nitro-Rausch: alle füllen ihr Nitro von selbst, die Gegner zünden es regelmäßig
        if (s.L.rausch) KART.nitroPlus(s, sp, dt * 0.15);
        // Ab «Schwer» holen die Gegner auch mit Nitro auf
        const takt = s.L.rausch ? (s.G.nitro || 22) * 0.42 : s.G.nitro;
        if (takt) for (const f of s.fahrer) if (!f.spieler && !f.boss && !f.dachs && f.ziel == null) { if (f.nitroUhr == null) f.nitroUhr = takt * (0.7 + 0.6 * s.rng()); f.nitroUhr -= dt; if (f.nitroUhr <= 0 && (s.L.rausch || f.fs < sp.fs + 4) && f.schleudern <= 0) { f.turbo = f.blitz = s.L.rausch ? 1.5 : 1.1; f.nitroUhr = takt * (0.8 + 0.4 * s.rng()); if (sp.fs - f.fs < 45) KART.ton(s, "turbo"); } }
        if (s.sturm && s.t > 2) {
          const m = s.sturm; m.fs = Math.max(m.fs, sp.fs - 170) + ((s.vm * (s.G.sturm + 0.09 * Math.min(1, s.t / 60))) / STUECK) * dt;
          if (m.fs >= sp.fs) { s.erwischt++; m.fs = sp.fs - 120; sp.schleudern = 0.75; sp.immun = 2; s.wackel = 0.6; KART.ton(s, s.L.lok ? "platsch" : "donner"); KART.melde(s, s.erwischt >= 3 ? (s.L.lok ? "Die Lok war schneller!" : "Vom Sturm verweht!") : `Erwischt! Noch ${3 - s.erwischt}`, 1.6); if (s.erwischt >= 3) { s.grund = "sturm"; KART.fertig(s); return; } }
        }
        if (s.art === "ko" && s.fahrer.length > 1) {
          const rd = 5 - s.fahrer.length, durch = s.fahrer.filter((f) => f.fs >= rd * s.S.N);
          if (durch.length >= s.fahrer.length - 1) {
            const l = s.fahrer.find((f) => f.fs < rd * s.S.N) || s.fahrer[0];
            if (l === sp) { s.platz = s.fahrer.length; s.grund = "ko"; KART.fertig(s); return; }
            s.fahrer = s.fahrer.filter((f) => f !== l); s.raus.push(l.name); KART.funken(s, l.x, l.y, 10, ["#ffffff", "#c9c4e6"], 14, 40); KART.melde(s, `${l.name} ist raus!`, 1.8); KART.ton(s, "gefangen");
          }
        }
        KART.spurSchritt(s);
        if (sp.fs >= s.runden * s.S.N) { sp.ziel = s.t; s.grund = "ziel"; KART.fertig(s); }
        else if (s.art === "zeit" && s.t > s.par * 2) { s.zeitUm = true; s.grund = "zeit"; KART.fertig(s); }
        else if (s.art === "eis" && !s.kugeln) { s.grund = "eis"; KART.fertig(s); }
        else { const tor = KART.torOffen(s); if (tor != null && s.torForm[s.torNr] !== "spur" && sp.fs >= tor - 17) KART.startFrage(s); }
      }
    },
    gefangen(s) {
      const d = s.dachs; s.gefangen++; d.immun = 3.4; d.turbo = 2.6; d.schleudern = 0;
      for (let k = 0; k < 6; k++) s.knochen.push(Object.assign(ort(s.S, d.idx + 14 + k * 5, Math.sin(k) * 18), { h: 0, gold: k === 5, weg: 0, einmal: true }));
      KART.funken(s, d.x, d.y, 10, ["#ffd166", "#ff5fa2", "#5fddbe"], 20, 55); KART.ton(s, "gefangen"); s.wackel = 0.2;
      KART.melde(s, s.gefangen >= 3 ? "Gefangen!" : `Erwischt! ${s.gefangen} von 3`, 1.6);
      if (s.gefangen >= 3) { s.grund = "gefangen"; KART.fertig(s); }
    },
    fahre(s, f, dt, ein, orte) {
      const S = s.S, N = S.N, sp = s.spieler, vm = s.vm, imZiel = f.ziel != null || (f.spieler && s.fertig != null);
      for (const k of ["immun", "schild", "magnet", "langsam", "blitz", "nass"]) if (f[k] > 0) f[k] -= dt;
      const auto = !f.spieler || imZiel;
      let lenk = 0;
      if (!auto) { lenk = ein.richtung || 0; if (ein.item) { if (f.item) KART.benutzeItem(s, f); else if (S.strasse) KART.zuendeNitro(s, f); ein.item = false; } }
      else {
        f.wackel += dt * 0.6; f.bahn = Math.sin(f.wackel) * 0.42;
        // Ausweichen: Autos vorne sehen und die Spur wechseln
        if (s.verkehr.length) {
          let nah = null, nd = 36; for (const v of s.verkehr) { let u = v.i - f.idx; if (u > N / 2) u -= N; if (u < -N / 2) u += N; if (u > -3 && u < (v.dir < 0 ? 44 : nd) && Math.abs(v.q - f.q) < 27) { nd = u; nah = v; } }
          if (nah) { const H0 = S.halb[f.idx], l = nah.q - 31, r = nah.q + 31, ql = l > -H0 * 0.9, qr = r < H0 * 0.9; f.weich = { q: ql && (!qr || Math.abs(l - f.q) <= Math.abs(r - f.q)) ? l : r, bis: s.t + 0.5 }; }
          if (f.weich && s.t < f.weich.bis) f.bahn = f.weich.q / S.halb[f.idx];
        }
        lenk = KART.lenkNach(f, KART.zielPunkt(s, f, 9 + Math.floor(f.v / 45)));
        if (f.item && !f.spieler && s.rng() < dt * 0.4) KART.benutzeItem(s, f);
        if (f.dachs && s.rng() < dt * 0.16 && s.t > 4 && s.fertig == null) s.pfuetzen.push({ e: f.e, x: f.x - Math.cos(f.w) * 22, y: f.y - Math.sin(f.w) * 22, t: s.t, von: f });
      }
      f.lenk += (lenk - f.lenk) * Math.min(1, dt * 10);
      // Zonen unter den Rädern
      let faktor = 1, griff = s.wetter === "regen" ? 6 : s.wetter === "schnee" ? 4 : s.wetter === "sandsturm" ? 9 : 14, schub = 0, unten = "";
      const H = S.halb[f.idx];
      for (const z of S.zonen) if (dazwischen(S, f.idx, z.a, z.l) && f.q >= z.q0 && f.q <= z.q1) {
        if (z.typ === "wind") { schub += z.kraft * (0.55 + 0.45 * Math.sin(s.t * 1.7)); f.wind = Math.sign(z.kraft); }
        if (f.h > 0) continue;
        if (z.typ === "eis") { griff = 2.6; unten = "eis"; }
        else if (z.typ === "matsch") { faktor *= 0.62; unten = "matsch"; } else if (z.typ === "sand") { faktor *= 0.72; unten = "sand"; }
        else if (z.typ === "band") { faktor *= 1.3; unten = "band"; } else if (z.typ === "gegenband") { faktor *= 0.8; unten = "gegenband"; }
        else if (z.typ === "wechsel") faktor *= KART.wechselGruen(s, z) ? 1.3 : 0.8;
      }
      // Funken-Turbo: durch eine Kurve lenken, dann loslassen. Kurzes Nachtippen in dieselbe Richtung zählt mit.
      if (!auto) {
        if (lenk && f.h <= 0 && f.v > 140 && !f.gras && f.schleudern <= 0) { f.driftP = 0; if (f.driftR === lenk) f.drift += dt; else { f.driftR = lenk; f.drift = 0; } if (f.drift > 0.4 && f.drift - dt <= 0.4) KART.ton(s, "funken"); }
        else if (!lenk && f.driftR && f.driftP < 0.22 && f.h <= 0 && !f.gras && f.schleudern <= 0) f.driftP += dt;
        else { if (!lenk && f.drift > 0.4 && f.h <= 0 && f.schleudern <= 0 && !f.gras) { f.turbo = Math.max(f.turbo, f.drift > 0.85 ? 0.85 : 0.45); KART.nitroPlus(s, f, f.drift > 0.85 ? 0.2 : 0.1); KART.ton(s, "funkenturbo"); } f.drift = 0; f.driftR = 0; }
        if (f.drift > 0.4 && Math.random() < 0.5) KART.funken(s, f.x - Math.cos(f.w) * 6 + Math.sin(f.w) * 7 * f.driftR, f.y - Math.sin(f.w) * 6 - Math.cos(f.w) * 7 * f.driftR, 1, f.drift > 0.85 ? ["#ffb020", "#ff5f6d"] : ["#7df9ff", "#ffffff"], 1, 22);
      }
      if (f.schleudern > 0) { f.schleudern -= dt; f.v *= Math.pow(0.35, dt); }
      else f.w += f.lenk * 2.8 * (f.spieler ? f.lenkF : Math.max(1, f.v / 240)) * Math.min(1, f.v / 110) * (f.h > 0 ? 0.55 : 1) * dt;
      // Lenkhilfe: ohne Lenken dreht sich das eigene Kart sanft in Fahrtrichtung
      if (f.spieler && !lenk && f.schleudern <= 0) f.w += winkel(S.pts[(f.idx + 7) % N].w - f.w) * Math.min(1, dt * 2.2);
      // Randhilfe: Nahe am Straßenrand zieht es sanft zurück zur Mitte, außer man lenkt gerade selbst dorthin
      if (f.spieler && f.h <= 0 && f.schleudern <= 0) { const rand = (Math.abs(f.q) - H * 0.62) / (H * 0.38); if (rand > 0 && lenk !== -Math.sign(f.q)) f.w += winkel(S.pts[(f.idx + 9) % N].w - Math.sign(f.q) * 0.42 * Math.min(1.4, rand) - f.w) * Math.min(1, dt * 3.4 * Math.min(1.3, rand)); }
      f.vw += winkel(f.w - f.vw) * Math.min(1, dt * griff); if (griff >= 14) f.vw = f.w;
      // Tempo
      const gras = Math.abs(f.q) > H + 2 && f.h <= 0;
      f.gras = gras ? f.gras + dt : 0;
      let vz = vm * f.tempo * (1 + Math.min(10, f.knochen) * 0.01) * faktor;
      if (!f.spieler && !f.dachs) { const ab = (f.fs - sp.fs) / 160; vz *= grenze(1 - ab * 0.12, s.G.lo, s.G.hi); }
      if (S.strasse && f.h <= 0) vz *= 1 - grenze(S.st[f.idx] * 0.55, -0.14, 0.13); // bergauf langsamer, bergab schneller
      if (f.sog > 0.35) { vz *= 1.07; KART.nitroPlus(s, f, dt * 0.16); }
      if (f.dachs) { const ab = f.fs - sp.fs; vz *= ab < 0 ? 1.4 : ab < 20 ? 1.1 : ab > 130 ? 0.55 : ab > 80 ? 0.78 : ab > 45 ? 0.94 : 1.02; }
      if (gras) vz *= 0.58;
      if (f.langsam > 0) vz *= 0.6;
      if (f.turbo > 0) { f.turbo -= dt; vz = Math.max(vz, vm * (S.strasse ? (f.blitz > 0 ? 1.5 : 1.32) : f.blitz > 0 ? 1.62 : 1.42) * (gras ? 0.75 : 1)); }
      if (imZiel) vz *= 0.7;
      // Rampe und Graben
      for (const r of S.rampen) {
        const e = (f.idx - r.i + N) % N;
        if (f.h <= 0 && e < 3 && Math.abs(f.q - r.q) < r.b && f.v > 90 && f.vh === 0) { f.vh = 80 * grenze(f.v / 240, 0.75, 1.2); f.h = 0.1; f.luft = 0; if (f.spieler) KART.ton(s, "sprung"); }
        else if (f.h <= 0 && e > 5 && e < 5 + r.loch && Math.abs(f.q - r.q) < r.b) { vz = Math.min(vz, vm * 0.5); if (f.nass <= 0) { KART.funken(s, f.x, f.y, 2, ["#ffffff", "#bfe3ff"], 8, 35); if (f.spieler) { KART.melde(s, S.daten.schwerkraft ? "Huch!" : "Platsch!"); KART.ton(s, "platsch"); } } f.nass = 0.6; }
      }
      // Kuppe: Ist die Straße schneller weg, als das Kart fallen kann, hebt es ab
      const fall = S.g + S.kr[f.idx] * f.v * f.v;
      if (S.strasse && f.h <= 0 && fall < 0 && f.v > 200) { f.h = 0.1; f.vh = 4; f.luft = 0; }
      if (f.h > 0) { f.luft += dt; f.vh -= Math.max(-160, fall) * dt; f.h += f.vh * dt; if (f.h <= 0) { f.h = 0; f.vh = 0; if (f.luft > 0.4) { f.turbo = Math.max(f.turbo, 0.4); KART.nitroPlus(s, f, 0.12); KART.funken(s, f.x, f.y, 1, ["#ffffff", "#ffd166"], 7, 34); if (f.spieler) { KART.ton(s, "landen"); s.wackel = 0.12; } } } }
      if (f.h <= 0) for (const t of S.turbo) if (dazwischen(S, f.idx, t.i, 7) && Math.abs(f.q - t.q) < t.b) { if (f.turbo < 0.3 && f.spieler) KART.ton(s, "turbo"); f.turbo = Math.max(f.turbo, 0.75); }
      f.v += (vz - f.v) * Math.min(1, dt * (vz > f.v ? 1.5 : 2.2) * (f.turbo > 0 ? 2.2 : 1));
      f.x += Math.cos(f.vw) * f.v * dt; f.y += Math.sin(f.vw) * f.v * dt;
      if (schub && !imZiel) { const n = normale(S.pts[f.idx]); f.x += n[0] * schub * dt * (f.spieler ? 1 : 0.3); f.y += n[1] * schub * dt * (f.spieler ? 1 : 0.3); }
      // Weicher Zaun: weit draußen schiebt es zurück zur Strecke
      const neu = naechster(S, f.x, f.y, f.idx, 40, 25);
      let d = neu.i - f.idx; if (d > N / 2) d -= N; if (d < -N / 2) d += N;
      f.idx = neu.i; f.fs += d; f.q = neu.q; f.runde = Math.max(f.runde, Math.floor(f.fs / N) + 1);
      const zaun = S.halb[f.idx] + (S.strasse ? 13 : 46), P0 = S.pts[f.idx];
      f.laengs = (f.x - P0.x) * Math.cos(P0.w) + (f.y - P0.y) * Math.sin(P0.w); f.e = S.e[f.idx] + S.st[f.idx] * f.laengs;
      if (neu.d > zaun) { const p = S.pts[f.idx], k = zaun / neu.d; f.x = p.x + (f.x - p.x) * k; f.y = p.y + (f.y - p.y) * k; f.q *= k; if (S.strasse && f.spieler && f.v > 120) { f.v *= 1 - 1.4 * dt; if (Math.random() < 0.6) KART.funken(s, f.x + Math.sin(f.w) * -Math.sign(f.q) * 9, f.y + Math.cos(f.w) * Math.sign(f.q) * 9, 5, ["#ffd166", "#fff3b0", "#ff8a2b"], 1, 34); } }
      if (f.gras > 3.5 || neu.d > 260) { const p = S.pts[f.idx]; Object.assign(f, { x: p.x, y: p.y, w: p.w, vw: p.w, v: 90, gras: 0, q: 0, immun: 1.5 }); if (f.spieler) KART.melde(s, "Zurück auf die Strecke"); }
      if (!f.spieler && f.ziel == null && f.fs >= s.runden * N) f.ziel = s.t;
      // Pakete, Sammelstücke, Pfützen, Hindernisse
      if (imZiel) return;
      // Verkehr: Zusammenstoß, knappes Vorbeifahren und Windschatten
      let sog = false;
      const hier = f.idx + f.laengs / STUECK, rel = (i) => { let u = i - hier; if (u > N / 2) u -= N; if (u < -N / 2) u += N; return u; };
      for (const v of s.verkehr) {
        const du = rel(v.i), dq = Math.abs(v.q - f.q);
        if (Math.abs(du) * STUECK < v.l + 9 && dq < v.b + 7 && f.h < 9) { if (f.immun <= 0 && (f.spieler || s.rng() < 0.25)) { if (KART.treffer(s, f, "Rumms!")) f.v = Math.min(f.v, v.dir > 0 ? v.v : 70); if (f.spieler) v.hit = true; } else if (!f.spieler) f.immun = Math.max(f.immun, 0.6); }
        if (!f.spieler) continue;
        if (v.dir > 0 && du > 1.5 && du < 11 && dq < 11) sog = true;
        if (v.du > 0 && v.du < 14 && du <= 0 && s.t > 1) {
          if (v.dir > 0) s.ueberholt++;
          if (!v.hit && dq < v.b + 7 + 13) { s.knapp++; if (s.art === "ueberholen") s.ueberholt++; KART.nitroPlus(s, f, 0.17); KART.melde(s, "Knapp! +Nitro", 0.8); KART.ton(s, "knapp"); }
          v.hit = false;
        }
        v.du = du;
      }
      if (S.strasse) { if (f.spieler) for (const g of s.fahrer) if (g !== f) { const du = rel(g.idx + g.laengs / STUECK); if (du > 1.5 && du < 11 && Math.abs(g.q - f.q) < 11) sog = true; } f.sog = sog ? Math.min(1, f.sog + dt) : Math.max(0, f.sog - dt * 2.5); }
      for (const k of s.kisten) if (k.weg <= s.t && f.h < 10 && Math.hypot(k.x - f.x, k.y - f.y) < 15) { k.weg = s.t + 3; if (!f.item && !f.dachs) { f.item = KART.zufallsItem(s, f); if (f.spieler) { KART.melde(s, ITEMS[f.item]); KART.ton(s, "paket"); KART.funken(s, k.x, k.y, 8, ["#ffd166", "#ff5fa2", "#5fddbe"], 8, 36); } } }
      const zieh = f.magnet > 0 ? 62 : 15;
      if (f.spieler || s.art === "rennen") for (const k of s.knochen) if (k.weg <= s.t && Math.abs((k.h || 0) - f.h) < (f.magnet > 0 ? 40 : 13) && Math.hypot(k.x - f.x, k.y - f.y) < zieh) {
        k.weg = k.einmal || s.art === "sammeln" ? s.t + (k.einmal ? 1e6 : 14) : s.t + 8; f.knochen = Math.min(10, f.knochen + 1);
        if (f.spieler) { s.knochenZahl++; KART.nitroPlus(s, f, 0.012); s.wert += k.gold ? 5 : 1; KART.ton(s, k.gold ? "gold" : "muenze"); if (k.gold) KART.funken(s, k.x, k.y, 8, ["#ffd166", "#fff3b0"], 8, 34); }
      }
      if (f.h < 5) for (const p of s.pfuetzen) if (!p.weg && (p.von !== f || s.t - p.t > 1) && Math.hypot(p.x - f.x, p.y - f.y) < 14) { if (p.von === f && f.dachs) continue; p.weg = true; KART.treffer(s, f, "Platsch!"); }
      if (f.dachs) return;
      for (const [h, liste] of orte) {
        if (h.art === "welle") { if (liste[0].aktiv && dazwischen(S, f.idx, h.a, h.laenge) && f.h <= 0) { f.v += (vm * 0.6 - f.v) * Math.min(1, dt * 3); if (f.nass <= 0 && f.spieler) { KART.melde(s, "Welle!"); KART.ton(s, "platsch"); } f.nass = 0.5; } continue; }
        for (const o of liste) {
          if (h.typ === "puls" && !o.aktiv) continue;
          if (f.h > o.h + 9 || Math.hypot(o.x - f.x, o.y - f.y) > o.r) continue;
          if (h.typ === "feder") { if (f.h <= 0 && f.vh === 0) { f.vh = 92; f.h = 0.1; f.luft = 0; if (f.spieler) { KART.melde(s, "Boing!"); KART.ton(s, "sprung"); } } }
          else if (h.art === "geysir") { if (f.h <= 0) { f.vh = 78; f.h = 0.1; f.luft = 0; if (f.spieler) { KART.melde(s, "Huiii!"); KART.ton(s, "sprung"); } } }
          else if (f.spieler || s.rng() < 0.35) KART.treffer(s, f, h.art === "lava" ? "Heiß!" : "Rumms!"); else f.immun = Math.max(f.immun, 0.8);
        }
      }
    },
    // Sterne: Rennen nach Platz, Missionen nach Zielen
    // Zielwerte für einen, zwei und drei Sterne, passend zur Schwierigkeit
    ziele(s) {
      const g = s.G.ziel;
      if (s.art === "sammeln" || s.art === "ueberholen") return s.L.ziele.map((z) => Math.round(z * g));
      if (s.art === "flug") return s.L.ziele.map((z) => Math.round(z * (0.6 + 0.4 * g) * 2) / 2);
      if (s.art === "blitzer") return [0.93, 1.05, 1.17].map((k) => Math.round(kmh(s.vm) * k * (0.6 + 0.4 * g)));
      if (s.art === "slalom") return [0.35, 0.6, 0.82].map((k) => Math.ceil(s.tore.length * Math.min(0.96, k * (0.5 + 0.5 * g))));
      return [];
    },
    blitzSchnitt(s) { const b = s.blitz.filter((x) => x.v); return b.length ? Math.round(b.reduce((n, x) => n + x.v, 0) / b.length) : 0; },
    sterneFuer(s) {
      if (s.art === "rennen") return s.grund === "ziel" ? Math.max(0, 4 - s.platz) : 0;
      if (s.art === "ko") return Math.max(0, 4 - s.platz);
      if (s.art === "sturm") return s.grund === "ziel" ? 3 - s.erwischt : 0;
      if (s.art === "duell") return s.grund !== "ziel" ? 0 : s.platz === 1 ? 3 : s.zielZeit - s.boss.ziel < 4 ? 2 : 1;
      if (s.art === "etappe") return s.grund !== "ziel" ? 0 : s.rest >= s.etappe ? 3 : s.rest >= s.etappe * 0.4 ? 2 : 1;
      if (s.art === "flug") return s.grund !== "ziel" ? 0 : KART.ziele(s).filter((z) => s.luftzeit >= z).length;
      if (s.art === "blitzer") return s.grund === "ziel" ? KART.ziele(s).filter((z) => KART.blitzSchnitt(s) >= z).length : 0;
      if (s.art === "ueberholen") return KART.ziele(s).filter((z) => s.ueberholt >= z).length;
      if (s.art === "sammeln") return KART.ziele(s).filter((z) => s.wert >= z).length;
      if (s.art === "fangen") return Math.min(3, s.gefangen);
      if (s.art === "slalom") return s.grund !== "ziel" ? 0 : KART.ziele(s).filter((z) => s.getroffen >= z).length;
      if (s.art === "eis") return s.grund !== "ziel" ? 0 : s.kugeln >= 4 ? 3 : s.kugeln >= 2 ? 2 : 1;
      return s.grund !== "ziel" ? 0 : KART.sternZeiten(s).filter((z) => s.zielZeit <= z).length;
    },
    sternZeiten(s) { return [1, 1.15, 1.6].map((k) => s.par * k * s.G.zeit); },
    punkteFuer(s) { return s.wert * 10 + Math.max(0, Math.floor(s.spieler.fs / 12)) + s.gefangen * 250 + s.getroffen * 40 + s.kugeln * 80 + s.ueberholt * 15 + Math.round(s.luftzeit * 60) + s.etappen.filter((e) => e.ok).length * 60 + s.knapp * 10 + s.blitz.reduce((n, b) => n + b.v, 0); },
    fertig(s) {
      const sp = s.spieler; s.fertig = s.t; s.zielZeit = s.t; if (s.art === "rennen" || s.art === "duell") s.platz = KART.platzVon(s, sp);
      s.sterne = KART.sterneFuer(s);
      s.punkte = KART.punkteFuer(s) + s.sterne * 250 + (s.art === "rennen" && s.sterne === 3 ? 250 : 0) + (s.grund === "ziel" ? Math.max(0, Math.round((s.par * 1.5 - s.zielZeit) * 8)) : 0);
      s.punkte = Math.round(s.punkte * s.G.punkte);
      KART.ton(s, s.sterne ? "sieg" : "ziel");
      if (s.sterne) KART.funken(s, sp.x + Math.cos(sp.w) * 30, sp.y + Math.sin(sp.w) * 30, 14, ["#ffd166", "#ff5fa2", "#5fddbe", "#7b6cff"], 40, 70);
    },
  };

  // ================= Fragen für das Zahlentor =================
  const mische = (a, rng) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  // bilder: Liste mit hundert Wörtern (Bild zur 1 zuerst). Zahlen, die noch nicht sitzen, kommen öfter dran.
  function fragenQuelle(stand, opt) {
    const T = stand.tor, W = opt.bilder || [];
    const zuletzt = [];
    // Eine Zahl auswählen: was noch nicht sitzt, kommt öfter
    const waehle = (rng, von, bis) => {
      const topf = [];
      for (let n = von; n <= bis; n++) { if (zuletzt.indexOf(n) >= 0) continue; const z = stand.zahlen[n], g = !z ? 2 : z.r < 2 ? 6 : z.r < 4 ? 2 : 1; for (let k = 0; k < g; k++) topf.push(n); }
      const n = topf[Math.floor(rng() * topf.length)]; zuletzt.push(n); if (zuletzt.length > Math.min(5, bis - von - 1)) zuletzt.shift();
      return n;
    };
    // form: schranke (vier Antworten), spur (drei Bögen) oder janein («Stimmt das?»)
    const hole = (rng, _, form) => {
      if (T.thema === "rechnen" || W.length < 4) return umformen(rechenFrage(opt.rechnen || T.rechnen || "einmaleins", rng), form, rng);
      const von = 1, bis = Math.min(T.bis || 20, W.length), n = waehle(rng, von, bis);
      const andere = []; for (let m = von; m <= bis; m++) if (m !== n) andere.push(m);
      const alle = mische([n].concat(mische(andere, rng).slice(0, 3)), rng), umgekehrt = form !== "janein" && rng() < 0.3;
      return umformen({ id: n, art: "bild", frage: umgekehrt ? W[n - 1] : String(n), hinweis: umgekehrt ? "Welche Zahl?" : "Welches Bild?", optionen: alle.map((m) => (umgekehrt ? String(m) : W[m - 1])), richtig: alle.indexOf(n), loesung: n + " = " + W[n - 1] }, form, rng);
    };
    // Code-Koffer: zwei Zahlen als vierstelliger Code, am Ziel aus vier ähnlichen Codes wiederfinden
    hole.koffer = (rng) => {
      if (T.thema === "rechnen" || W.length < 10) return null;
      const bis = Math.min(T.bis || 20, W.length, 99), a = waehle(rng, 1, bis), b = waehle(rng, 1, bis), z = (n) => (n < 10 ? "0" : "") + n;
      let c = a, d = b; while (c === a || c === b) c = 1 + Math.floor(rng() * bis); while (d === a || d === b || d === c) d = 1 + Math.floor(rng() * bis);
      const alle = mische([[a, b], [a, d], [c, b], [b, a]], rng);
      return { code: z(a) + " " + z(b), bilder: W[a - 1] + " und " + W[b - 1], optionen: alle.map((x) => z(x[0]) + " " + z(x[1])), richtig: alle.findIndex((x) => x[0] === a && x[1] === b), ids: [a, b] };
    };
    return hole;
  }
  function umformen(f, form, rng) {
    if (form === "spur") { const falsch = f.optionen.filter((_, i) => i !== f.richtig).slice(0, 2), alle = mische([f.optionen[f.richtig]].concat(falsch), rng); return Object.assign({}, f, { form, optionen: alle, richtig: alle.indexOf(f.optionen[f.richtig]) }); }
    if (form === "janein") { const stimmt = rng() < 0.5, falsch = f.optionen.filter((_, i) => i !== f.richtig)[0]; return Object.assign({}, f, { form, frage: f.frage + " = " + (stimmt ? f.optionen[f.richtig] : falsch), hinweis: "Stimmt das?", optionen: ["Stimmt", "Stimmt nicht"], richtig: stimmt ? 0 : 1 }); }
    return f;
  }
  function rechenFrage(art, rng) {
    const z = (a, b) => a + Math.floor(rng() * (b - a + 1));
    let frage, e;
    if (art === "minus") { if (rng() < 0.7) { const a = z(11, 20), b = z(2, 9); frage = a + " − " + b; e = a - b; } else { const a = z(3, 10) * 10, b = z(1, a / 10 - 1) * 10; frage = a + " − " + b; e = a - b; } }
    else { const a = z(3, 9), b = z(3, 9); if (rng() < 0.7) { frage = a + " · " + b; e = a * b; } else { frage = a * b + " : " + a; e = b; } }
    const nah = mische((art === "minus" && e % 10 === 0 && e > 9 ? [10, -10, 20, -20] : art === "minus" ? [1, -1, 2, -2, 10] : e > 10 ? [1, -1, 2, -2, 10, -10] : [1, -1, 2, -2]).map((d) => e + d).filter((x) => x > 0), rng).slice(0, 3);
    for (let k = 3; nah.length < 3; k++) if (nah.indexOf(e + k) < 0) nah.push(e + k);
    const alle = mische([e].concat(nah), rng);
    return { id: 0, art: "rechnen", frage, hinweis: "Was kommt heraus?", optionen: alle.map(String), richtig: alle.indexOf(e), loesung: frage + " = " + e };
  }

  // ================= Spielstand =================
  // frei: höchstes offenes Level (0 = das erste). level[id]: s Sterne, z Bestzeit, v Versuche ohne Stern. zahlen[n]: r sitzt (0 bis 5), n gefragt, t beste Zeit
  const TOR = { an: [0, 1, 2], bis: [10, 20, 50, 100], sek: [2, 3, 4], thema: ["bilder", "rechnen"], rechnen: ["einmaleins", "minus"], form: ["mix", "schranke", "spur", "janein", "koffer"], grad: [0, 1, 2, 3, 4, 5], welt: ["strasse", "kart"], alle: [0, 1], wagen: WAGEN.map((w) => w.id) };
  // Zwei Welten mit eigenem Fortschritt: Level 1 bis 44 (frei) und die Straßen ab 45 (freiS). «alle» öffnet alles.
  const KARTWELT = 44, weltVon = (nr) => (nr < KARTWELT ? "kart" : "strasse");
  const offen = (stand, nr) => !!stand.tor.alle || (nr < KARTWELT ? nr <= stand.frei : nr - KARTWELT <= stand.freiS);
  const neuestes = (stand, welt) => (welt === "kart" ? stand.frei : KARTWELT + stand.freiS);
  function standLesen(roh) {
    const o = roh && typeof roh === "object" ? roh : {}, zahl = (x, d, a, b) => (typeof x === "number" && isFinite(x) ? grenze(x, a, b) : d);
    const siege = Math.floor(zahl(o.siege, 0, 0, 1e6));
    const s = { best: Math.floor(zahl(o.best, 0, 0, 1e9)), runden: Math.floor(zahl(o.runden, 0, 0, 1e6)), siege, frei: Math.floor(zahl(o.frei, Math.min(5, siege), 0, KARTWELT - 1)), freiS: Math.floor(zahl(o.freiS, 0, 0, LEVEL.length - KARTWELT - 1)), level: {}, tor: { an: 0, thema: "bilder", rechnen: "einmaleins", bis: 20, sek: 2, form: "mix", grad: 0, wagen: "kart", welt: "strasse", alle: 0 }, zahlen: {},
      auto: Math.round(zahl(o.auto, 2, 1, 5) * 100) / 100, bonus: Math.floor(zahl(o.bonus, 0, 0, 60)), koffer: Math.floor(zahl(o.koffer, 0, 0, 1e6)), tag: typeof o.tag === "string" && /^\d{4}-\d\d-\d\d$/.test(o.tag) ? o.tag : "" };
    const lv = o.level && typeof o.level === "object" ? o.level : {};
    for (const l of LEVEL) { const x = lv[l.id]; if (x && typeof x === "object") s.level[l.id] = { s: Math.floor(zahl(x.s, 0, 0, 3)), z: zahl(x.z, 0, 0, 600), v: Math.floor(zahl(x.v, 0, 0, 999)), g: Math.floor(zahl(x.g, 0, 0, 5)) }; }
    const t = o.tor && typeof o.tor === "object" ? o.tor : {};
    for (const k of Object.keys(TOR)) if (TOR[k].indexOf(t[k]) >= 0) s.tor[k] = t[k];
    // Kommen neue Level dazu, geht es nach dem bisher letzten direkt weiter
    while (s.freiS < LEVEL.length - KARTWELT - 1 && (s.level[LEVEL[KARTWELT + s.freiS].id] || {}).s > 0) s.freiS++;
    const za = o.zahlen && typeof o.zahlen === "object" ? o.zahlen : {};
    for (let n = 1; n <= 100; n++) { const x = za[n]; if (x && typeof x === "object") s.zahlen[n] = { r: Math.floor(zahl(x.r, 0, 0, 5)), n: Math.floor(zahl(x.n, 0, 0, 1e6)), t: zahl(x.t, 0, 0, 600) }; }
    return s;
  }
  // Nach dem Spiel: Sterne, Bestzeit und Zahlen eintragen, nächstes Level öffnen. Nach drei Versuchen geht es auf jeden Fall weiter.
  function eintragen(stand, erg, datum) {
    const L = LEVEL[erg.level], vorSterne = garageSterne(stand), aus = { neuFrei: null, mehrSterne: false, bestzeit: false, trost: false, pokal: false, grad: null, wagen: null, bonus: false };
    const x = erg.tag ? { s: 0, z: 0, v: 0, g: 0 } : stand.level[L.id] || (stand.level[L.id] = { s: 0, z: 0, v: 0, g: 0 });
    for (const q of erg.tor || []) if (q.id) { const z = stand.zahlen[q.id] || (stand.zahlen[q.id] = { r: 0, n: 0, t: 0 }); z.n++; z.r = q.ok ? Math.min(5, z.r + (q.schnell ? 2 : 1)) : 0; if (q.ok) z.t = z.t ? Math.min(z.t, Math.round(q.sek * 10) / 10) : Math.round(q.sek * 10) / 10; }
    if (erg.abbruch) return aus;
    // Automatik: nach Siegen wird es schwerer, nach Pech wieder leichter
    if (!stand.tor.grad) { const vor = Math.round(stand.auto); stand.auto = Math.round(grenze(stand.auto + [-0.4, -0.12, 0.08, 0.34][erg.sterne], 1, 5) * 100) / 100; const nach = Math.round(stand.auto); if (nach !== vor) aus.grad = { name: GRADE[nach].name, hoch: nach > vor }; }
    if (erg.koffer) { stand.koffer++; if (stand.bonus < 60) { stand.bonus++; aus.bonus = true; } }
    const heute = datum || heuteText();
    if (erg.tag) { if (erg.sterne && stand.tag !== heute) { stand.tag = heute; if (stand.bonus < 60) { stand.bonus++; aus.bonus = true; } } }
    if (erg.sterne === 3) x.g = Math.max(x.g || 0, erg.grad || 2);
    if (erg.sterne > x.s) { x.s = erg.sterne; aus.mehrSterne = true; aus.pokal = !!L.finale && erg.sterne > 0; }
    if (erg.grund === "ziel" && (erg.art === "rennen" || erg.art === "zeit") && (!x.z || erg.zeit < x.z)) { aus.bestzeit = x.z > 0; x.z = Math.round(erg.zeit * 10) / 10; }
    if (!erg.sterne) x.v++;
    if (!erg.tag && L.nr === neuestes(stand, weltVon(L.nr)) && LEVEL[L.nr + 1] && weltVon(L.nr + 1) === weltVon(L.nr) && (erg.sterne > 0 || x.v >= 3)) { if (L.nr < KARTWELT) stand.frei++; else stand.freiS++; aus.neuFrei = LEVEL[L.nr + 1]; aus.trost = !erg.sterne; }
    const jetzt = garageSterne(stand); aus.wagen = WAGEN.filter((w) => w.ab > vorSterne && w.ab <= jetzt).pop() || null;
    return aus;
  }
  const garageSterne = (stand) => sterneGesamt(stand) + stand.bonus;
  const wagenOffen = (stand, id) => { const w = WAGEN.find((x) => x.id === id); return !!w && garageSterne(stand) >= w.ab; };
  const heuteText = () => { const d = new Date(), z = (n) => (n < 10 ? "0" : "") + n; return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate()); };
  // Rennen des Tages: ein bekanntes Level, aber andersherum und oft bei anderem Wetter. Für alle Kinder am selben Tag gleich aufgebaut.
  function tagesLevel(stand, datum) {
    const text = datum || heuteText(); let h = 7; for (const z of text) h = (h * 31 + z.charCodeAt(0)) >>> 0;
    const rng = zufall(h); rng(); const topf = LEVEL.filter((l) => l.art !== "eis" && (offen(stand, l.nr) || l.nr < 6 || (l.nr >= KARTWELT && l.nr < KARTWELT + 4))), l = topf[Math.floor(rng() * topf.length)], drin = ["koralle", "mond", "hoehle", "spielzeug", "vulkan", "wueste", "tiefsee", "orbit", "lava", "winterdorf", "achterbahn", "geister"].indexOf(l.strecke) >= 0;
    return Object.assign({}, l, { spiegel: !l.spiegel, wetter: drin ? "" : ["regen", "schnee", "regen", ""][Math.floor(rng() * 4)], tag: true, datum: text });
  }
  // Manche Level sind eine Spielart einer Rennart: gleiche Regeln, eigener Name
  const artVon = (l) => (l.rausch ? { name: "Nitro-Rausch", icon: "💨" } : l.lok ? { name: "Lok-Flucht", icon: "🚂" } : ART[l.art]);
  const sterneGesamt = (stand) => LEVEL.reduce((n, l) => n + ((stand.level[l.id] || {}).s || 0), 0);

  // ================= Levelauswahl und Ergebnis (HTML für beide Apps) =================
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const sterneHtml = (n) => `<span class="ks-sterne" aria-label="${n} von 3 Sternen">${"★".repeat(n)}<i>${"★".repeat(3 - n)}</i></span>`;
  const umrisse = {};
  function umriss(l) {
    const key = l.strecke + (l.spiegel ? "-s" : "");
    if (!umrisse[key]) umrisse[key] = glatt(STRECKEN[l.strecke].punkte.map((p) => [l.spiegel ? 100 - p[0] : p[0], p[1]])).filter((_, i) => i % 8 === 0).map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ");
    return `<svg viewBox="-4 -4 108 108" aria-hidden="true"><polygon points="${umrisse[key]}" fill="none" stroke="rgba(20,16,50,.35)" stroke-width="13" stroke-linejoin="round"/><polygon points="${umrisse[key]}" fill="none" stroke="#fff" stroke-width="8" stroke-linejoin="round"/></svg>`;
  }
  // Zielwerte ohne laufendes Spiel, für die Anzeige auf der Levelkarte
  function zielText(l, grad) {
    const G = GRADE[grad], stern = (w) => w.map((x, i) => "★".repeat(i + 1) + " " + x).join(" · ");
    if (l.art === "ko") return "★ eine Runde · ★★ zwei Runden überstehen · ★★★ Sieg";
    if (l.art === "duell") return "★ ankommen · ★★ dicht dran · ★★★ Sieg";
    if (l.art === "etappe") return "★ ankommen · ★★ mit etwas Restzeit · ★★★ mit viel Restzeit";
    if (l.art === "flug") return stern(l.ziele.map((z) => String(Math.round(z * (0.6 + 0.4 * G.ziel) * 2) / 2).replace(".", ",") + " s")) + " in der Luft";
    if (l.art === "sturm") return "★★★ nie erwischt · ★★ einmal · ★ zweimal";
    if (l.art === "ueberholen") return stern(l.ziele.map((z) => Math.round(z * G.ziel) + " Autos"));
    if (l.art === "blitzer") return stern([0.93, 1.05, 1.17].map((k) => Math.round(kmh(240 * STRECKEN[l.strecke].tempoMax) * k * (0.6 + 0.4 * G.ziel)) + " km/h"));
    if (l.art === "rennen") return "★ Platz 3 · ★★ Platz 2 · ★★★ Sieg";
    if (l.art === "sammeln") return stern(l.ziele.map((z) => "ab " + Math.round(z * G.ziel)));
    if (l.art === "slalom") return "★ jedes dritte Tor · ★★ mehr als die Hälfte · ★★★ fast alle";
    if (l.art === "eis") return "★ eine Kugel im Ziel · ★★ ab zwei · ★★★ ab vier";
    if (l.art === "fangen") return "★ einmal erwischt · ★★ zweimal · ★★★ dreimal";
    const S = baue(l.strecke, l.spiegel), par = (S.laenge * ART.zeit.runden) / S.vm; return stern([1.6, 1.15, 1].map((k) => Math.floor(par * k * G.zeit) + " s"));
  }
  // Kleines Bild je Fahrzeug für die Garage, von der Seite gesehen
  function wagenBild(id, zu) {
    const f = { kart: "#7b6cff", flitzer: "#ff5a4f", kugel: "#ffc23c", keil: "#2f6fe0", gleiter: "#2fc7b2", stachel: "#ff6fae", gold: "#f2b01e", feuer: "#e8412a", komet: "#5b6cff", panther: "#2e2a48", sternschnuppe: "#ff8fd0" }[id], k = zu ? "#6f6a8c" : f;
    const form = { kart: "M8 30 L14 22 L34 22 L38 16 L46 16 L48 24 L66 25 L70 31 Z", flitzer: "M4 31 Q6 23 20 22 L32 14 Q42 11 50 21 Q68 22 74 31 Z", kugel: "M10 31 Q8 8 38 8 Q66 8 68 31 Z", keil: "M4 31 L6 20 L26 18 L36 12 L48 13 L56 20 L76 27 L76 31 Z", gleiter: "M4 25 Q10 15 34 15 Q44 7 54 16 Q70 17 76 25 Q60 32 40 32 Q18 32 4 25 Z", stachel: "M3 27 L12 13 L16 21 L34 19 Q44 10 53 20 L77 28 L70 32 L8 32 Z", gold: "M3 30 L7 12 L16 12 L18 20 L32 18 Q43 9 53 19 L77 27 L77 31 Z", feuer: "M2 24 L10 10 L14 19 L22 13 L24 19 L34 17 Q44 8 54 18 L78 28 L74 32 L6 32 Z", komet: "M2 20 L18 20 L30 14 Q44 6 56 16 Q74 18 78 27 L66 32 L14 32 L20 26 L6 26 Z", panther: "M3 29 Q5 21 18 20 L30 13 L33 8 L38 12 Q50 11 57 20 Q72 21 77 28 L74 32 L6 32 Z", sternschnuppe: "M1 22 L12 21 L15 10 L20 19 Q32 9 48 12 Q60 14 66 20 L79 28 L70 32 L10 32 Z" }[id];
    const rad = id === "gleiter" ? `<ellipse cx="22" cy="37" rx="12" ry="2.6" fill="#7df9ff" opacity=".8"/><ellipse cx="58" cy="37" rx="12" ry="2.6" fill="#7df9ff" opacity=".8"/>` : [20, 59].map((x) => `<circle cx="${x}" cy="32" r="7" fill="#26232f"/><circle cx="${x}" cy="32" r="3" fill="#d6d3e6"/>`).join("");
    return `<svg viewBox="0 0 80 42" aria-hidden="true"><path d="${form}" fill="${k}"/><path d="${form}" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.4"/>${rad}</svg>`;
  }
  const grad = (stand) => stand.tor.grad || Math.round(stand.auto);
  // o: { stand, gewaehlt, sperre: Text oder "", gesperrt: Los-Knopf aus (Text steht schon woanders), kosten: "1 Token", ding: "Knochen", datum }
  function auswahl(o) {
    const K = o.stand, g = o.gewaehlt == null || !LEVEL[o.gewaehlt] || !offen(K, o.gewaehlt) || weltVon(o.gewaehlt) !== K.tor.welt ? neuestes(K, K.tor.welt) : o.gewaehlt, l = LEVEL[g], D = STRECKEN[l.strecke], x = K.level[l.id] || { s: 0, z: 0 }, T = K.tor, gr = grad(K), aus = o.sperre || o.gesperrt ? "disabled" : "";
    const verlauf = (y) => `background:linear-gradient(160deg,${STRECKEN[y.strecke].farben[0]},${STRECKEN[y.strecke].farben[1]})`;
    const kn = (feld, wert, text) => `<button class="ks-chip${T[feld] === wert ? " an" : ""}" data-act="kart-tor" data-arg="${feld}:${wert}" aria-pressed="${T[feld] === wert}">${text}</button>`;
    const gs = garageSterne(K), tl = tagesLevel(K, o.datum), tagFertig = K.tag === tl.datum, naechster = WAGEN.find((w) => w.ab > gs);
    const krone = (n) => (n >= 3 ? `<span class="ks-krone g${n}" title="Drei Sterne auf ${GRADE[n].name}">👑 ${GRADE[n].name}</span>` : "");
    const welt = (w, icon, name, n) => `<button class="ks-welt${T.welt === w ? " an" : ""}" data-act="kart-tor" data-arg="welt:${w}" aria-pressed="${T.welt === w}"><span aria-hidden="true">${icon}</span><b>${name}</b><small>${n} Level</small></button>`;
    return `<nav class="ks-welten">${welt("strasse", "🌆", "Straßen-Welt", LEVEL.length - KARTWELT)}${welt("kart", "🏁", "Kart-Welt", KARTWELT)}</nav>
      <section class="ks-start" style="${verlauf(l)}">
        <div class="ks-start-bild">${umriss(l)}<span>${D.icon}</span></div>
        <div class="ks-start-text"><small>${POKALE[l.pokal].icon} Level ${g < KARTWELT ? g + 1 : g - KARTWELT + 1} · ${artVon(l).icon} ${artVon(l).name}</small><h2>${esc(l.name)}</h2><p>${esc(D.name)}${l.spiegel ? ", spiegelverkehrt" : ""}</p><p>${esc(l.text.replace("Sammelstücke", o.ding))}</p>
          <p class="ks-ziel">${zielText(l, gr)}</p>${x.s || x.z ? `<p class="ks-best">${sterneHtml(x.s)}${x.z ? ` Bestzeit ${x.z.toFixed(1).replace(".", ",")} s` : ""} ${krone(x.g || 0)}</p>` : ""}
          <button class="btn haupt gross ks-los" data-act="spiel-start" data-arg="kart" ${aus}>Los!${o.kosten ? ` <small>(${esc(o.kosten)})</small>` : ""}</button></div></section>
      ${o.sperre ? `<p class="hinweis regel">${esc(o.sperre)}</p>` : ""}
      <section class="ks-tor ks-grad"><div class="ks-tor-kopf"><span aria-hidden="true">🎚️</span><div><h2>Schwierigkeit: ${T.grad ? GRADE[gr].name : `Automatik (gerade ${GRADE[gr].name})`}</h2><p>${T.grad ? "Je schwerer, desto schneller die Gegner und desto mehr Punkte. Ab «Schwer» gibt es für drei Sterne eine Krone." : "Nach Siegen wird es langsam schwerer, nach Pech wieder leichter."}</p></div></div>
        <div class="ks-regler" role="group" aria-label="Schwierigkeit">${[1, 2, 3, 4, 5].map((n) => `<button class="ks-stufe s${n}${T.grad === n ? " an" : ""}${!T.grad && n === gr ? " auto" : ""}${n <= gr ? " voll" : ""}" data-act="kart-tor" data-arg="grad:${n}" aria-pressed="${T.grad === n}"><i></i><b>${GRADE[n].name}</b></button>`).join("")}</div>
        <div class="ks-chips">${kn("grad", 0, "🤖 Automatik")}</div></section>
      <section class="ks-tor ks-tag"><div class="ks-tor-kopf"><span aria-hidden="true">🗓️</span><div><h2>Rennen des Tages</h2><p>${esc(STRECKEN[tl.strecke].name)}, ${artVon(tl).name}${tl.spiegel ? ", spiegelverkehrt" : ""}${tl.wetter === "regen" ? ", bei Regen 🌧️" : tl.wetter === "schnee" ? ", im Schnee ❄️" : ""}. ${tagFertig ? "Heute schon geschafft, der Garagenstern ist deiner!" : "Ein Stern im Rennen bringt einen Extra-Stern für die Garage."}</p></div></div>
        <div class="ks-chips"><button class="ks-chip an" data-act="spiel-start" data-arg="kart:tag" ${aus}>${tagFertig ? "Noch mal fahren" : "Mitfahren"}${o.kosten ? ` (${esc(o.kosten)})` : ""}</button></div></section>
      <details class="ks-tor ks-garage" ${zuletztFeld === "wagen" ? "open" : ""}><summary><span aria-hidden="true">🏎️</span> <b>Garage: ${esc((WAGEN.find((w) => w.id === T.wagen) || WAGEN[0]).name)}</b> <small>${gs} ★${naechster ? `, nächstes Auto ab ${naechster.ab} ★` : ", alle Autos offen"}</small></summary>
        <div class="ks-wagen">${WAGEN.map((w) => { const zu = gs < w.ab; return `<button class="ks-auto${T.wagen === w.id ? " an" : ""}${zu ? " zu" : ""}" data-act="kart-tor" data-arg="wagen:${w.id}" ${zu ? "disabled" : ""} aria-pressed="${T.wagen === w.id}">${wagenBild(w.id, zu)}<b>${esc(w.name)}</b><small>${zu ? `🔒 ab ${w.ab} ★` : esc(w.text)}</small></button>`; }).join("")}</div></details>
      <section class="ks-tor"><div class="ks-tor-kopf"><span aria-hidden="true">🧠</span><div><h2>Zahlentor</h2><p>${{ mix: "Mal hält eine Schranke alle an, mal wählst du beim Fahren die richtige Spur, mal heißt es «Stimmt das?». Manchmal ist ein Code-Koffer dabei.", schranke: "Eine Schranke hält kurz alle Karts an.", spur: "Du fährst weiter und wählst beim Fahren den Bogen mit der richtigen Antwort.", janein: `Die Schranke zeigt eine ${T.thema === "bilder" ? "Zahl mit Bild" : "Aufgabe mit Ergebnis"}. Stimmt das oder nicht?`, koffer: "Am Start siehst du einen vierstelligen Code. Weißt du ihn im Ziel noch?" }[T.form]} ${T.form === "koffer" ? "Dafür gibt es einen Stern für die Garage." : `Richtig${T.form === "spur" ? "" : ` in unter ${T.sek} Sekunden`} gibt Blitz-Turbo, sonst fährst du einfach weiter.`}</p></div></div>
        <div class="ks-chips">${kn("an", 0, "Aus")}${kn("an", 1, "1× pro Runde")}${kn("an", 2, "2× pro Runde")}</div>
        ${T.an ? `<div class="ks-chips"><small>Fragen</small>${kn("thema", "bilder", "Zahlenbilder nach Gregor Staub")}${kn("thema", "rechnen", "Rechnen")}</div>${T.thema === "rechnen" ? `<div class="ks-chips"><small>Aufgaben</small>${kn("rechnen", "einmaleins", "Einmaleins")}${kn("rechnen", "minus", "Minus")}</div>` : ""}<div class="ks-chips"><small>Art</small>${kn("form", "mix", "🎲 Gemischt")}${kn("form", "schranke", "🚧 Schranke")}${kn("form", "spur", "🛣️ Spurwahl")}${kn("form", "janein", "👍 Stimmt das?")}${T.thema === "bilder" ? kn("form", "koffer", "💼 Code-Koffer") : ""}</div>${T.thema === "bilder" ? `<div class="ks-chips"><small>Zahlen</small>${TOR.bis.map((b) => kn("bis", b, "1 bis " + b)).join("")}</div>` : ""}<div class="ks-chips"><small>${T.form === "spur" ? "Vorlauf" : "Turbo unter"}</small>${TOR.sek.map((b) => kn("sek", b, b + " s")).join("")}</div>` : ""}</section>
      <p class="ks-summe">★ ${sterneGesamt(K)} von ${LEVEL.length * 3} · Siege: <b>${K.siege}</b> · Rekord: <b>${K.best}</b></p>
      ${POKALE.map((p, k) => { const teil = LEVEL.filter((y) => y.pokal === k); if (weltVon(teil[0].nr) !== T.welt) return ""; const fin = K.level[teil[teil.length - 1].id], n = teil.reduce((m, y) => m + ((K.level[y.id] || {}).s || 0), 0); return `<details class="ks-pokal" ${l.pokal === k ? "open" : ""}><summary><h2>${p.icon} ${p.name}${fin && fin.s ? " 🏆" : ""}</h2><small>${!offen(K, teil[0].nr) ? "🔒" : `★ ${n}/${teil.length * 3}`}</small></summary><div class="ks-level">${teil.map((y) => { const zu = !offen(K, y.nr), st = K.level[y.id] || { s: 0 }; return `<button class="ks-kachel${zu ? " zu" : ""}${y.nr === g ? " gewaehlt" : ""}${y.finale ? " finale" : ""}" style="${verlauf(y)}" data-act="kart-level" data-arg="${y.nr}" ${zu ? "disabled" : ""}><span class="ks-nr">${y.nr < KARTWELT ? y.nr + 1 : y.nr - KARTWELT + 1} ${ART[y.art].icon}${(st.g || 0) >= 3 ? "👑" : ""}</span>${zu ? `<span class="ks-schloss" aria-hidden="true">🔒</span>` : umriss(y)}<b>${esc(y.name)}</b>${zu ? `<small>noch zu</small>` : sterneHtml(st.s)}</button>`; }).join("")}</div></details>`; }).join("")}`;
  }
  // Tippen auf einen Tor-Knopf; true, wenn sich etwas geändert hat
  let zuletztFeld = "";
  function torSetzen(stand, arg) { const [feld, roh] = String(arg).split(":"), wert = /^\d+$/.test(roh) ? Number(roh) : roh; if (!Array.isArray(TOR[feld]) || TOR[feld].indexOf(wert) < 0 || (feld === "wagen" && !wagenOffen(stand, wert))) return false; if (feld === "thema" && wert === "rechnen" && stand.tor.form === "koffer") stand.tor.form = "mix"; zuletztFeld = feld; stand.tor[feld] = wert; return true; }
  function ergebnisHtml(erg, r, ding) {
    const L = LEVEL[erg.level], t = erg.tor || [], ok = t.filter((q) => q.ok).length, bl = t.filter((q) => q.schnell).length;
    const kopf = erg.abbruch ? "Fahrt beendet." : erg.art === "ko" ? (erg.platz === 1 ? "Sieg! Alle anderen sind raus. 🏆" : `Raus auf Platz ${erg.platz}. Das war knapp!`) : erg.art === "blitzer" ? `Im Schnitt ${erg.schnitt} km/h!` : erg.art === "ueberholen" ? `${erg.ueberholt} Autos überholt!` : erg.art === "sturm" ? (erg.grund === "ziel" ? (erg.erwischt ? "Dem Sturm entkommen!" : "Der Sturm hatte keine Chance!") : "Der Sturm war schneller.") : erg.art === "duell" ? (erg.platz === 1 ? `Sieg gegen ${esc((L.boss || {}).name || "den Boss")}! 🏆` : erg.abstand < 4 ? `Nur ${erg.abstand.toFixed(1).replace(".", ",")} Sekunden dahinter!` : "Angekommen! Beim nächsten Mal packst du ihn.") : erg.art === "etappe" ? (erg.grund === "ziel" ? `Angekommen mit ${Math.floor(erg.rest)} Sekunden Rest!` : `${erg.etappen} Etappen geschafft, dann war die Uhr leer.`) : erg.art === "flug" ? `${erg.luftzeit.toFixed(1).replace(".", ",")} Sekunden in der Luft!` : erg.art === "rennen" ? (erg.platz === 1 ? "Sieg! Platz 1. 🏆" : `Platz ${erg.platz} von 4. Gut gefahren!`) : erg.art === "sammeln" ? `${erg.wert} Punkte gesammelt!` : erg.art === "fangen" ? (erg.gefangen >= 3 ? "Der Frechdachs ist gefangen!" : `${erg.gefangen} von 3 Mal erwischt.`) : erg.art === "slalom" ? `${erg.getroffen} von ${erg.tore} Toren getroffen!` : erg.art === "eis" ? (erg.kugeln ? `${erg.kugeln} von 5 Eiskugeln geliefert!` : "Das Eis ist geschmolzen. Gleich noch mal!") : erg.grund === "ziel" ? "Im Ziel!" : "Die Zeit ist um.";
    return `<p class="leise">${erg.tag ? "Rennen des Tages" : esc(L.name)} · ${GRADE[erg.grad || 2].name}</p><h2 class="ks-erg">${kopf}</h2>${erg.abbruch ? "" : `<div class="ks-gross">${sterneHtml(erg.sterne)}</div>`}
      <p class="leise">${erg.grund === "ziel" ? erg.zeit.toFixed(1).replace(".", ",") + " Sekunden, " : ""}${erg.knochen} ${esc(ding)} gesammelt</p>
      ${r.bestzeit ? `<p><b>Neue Bestzeit!</b></p>` : ""}${r.pokal ? `<p><b>${POKALE[L.pokal].icon} Der ${POKALE[L.pokal].name} gehört dir!</b></p>` : ""}
      ${t.length ? `<p>🧠 Zahlentor: ${ok} von ${t.length} richtig${bl ? `, ${bl}× Blitz-Turbo` : ""}</p>` : ""}
      ${erg.koffer === true ? `<p>💼 Koffer geknackt!${r.bonus ? " +1 Garagenstern" : ""}</p>` : erg.koffer === false ? `<p>💼 Der Koffer bleibt heute zu. Nächstes Mal!</p>` : erg.tag && r.bonus ? `<p>🗓️ +1 Garagenstern</p>` : ""}
      ${r.wagen ? `<p class="freispiel-text"><b>🏎️ Neu in der Garage: ${esc(r.wagen.name)}!</b></p>` : ""}${r.grad ? `<p>🎚️ ${r.grad.hoch ? "Du bist gut! Jetzt" : "Weiter geht es mit"}: <b>${r.grad.name}</b></p>` : ""}
      ${r.neuFrei ? `<p class="freispiel-text"><b>${r.trost ? "Drei Mal probiert, das zählt!" : "Geschafft!"} Neu offen: ${esc(r.neuFrei.name)}</b></p>` : ""}`;
  }

  // ================= Töne =================
  let ac = null;
  function klang(name) {
    try {
      ac = ac || new (root.AudioContext || root.webkitAudioContext)(); if (ac.state === "suspended") ac.resume();
      const n = (f, ab, l, typ, laut, bis) => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + ab; o.type = typ || "sine"; o.frequency.setValueAtTime(f, t); if (bis) o.frequency.exponentialRampToValueAtTime(bis, t + l); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(laut || 0.07, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + l); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + l + 0.02); };
      ({
        tick: () => n(440, 0, 0.14, "triangle", 0.09), los: () => { n(660, 0, 0.12, "triangle", 0.1); n(990, 0.1, 0.3, "triangle", 0.1); },
        muenze: () => n(1180, 0, 0.09, "sine", 0.045, 1500), gold: () => { n(990, 0, 0.1); n(1320, 0.07, 0.1); n(1760, 0.14, 0.2); },
        turbo: () => n(180, 0, 0.45, "sawtooth", 0.05, 720), funken: () => n(1500, 0, 0.06, "square", 0.02), funkenturbo: () => n(320, 0, 0.25, "sawtooth", 0.045, 760),
        sprung: () => n(300, 0, 0.3, "sine", 0.08, 760), landen: () => n(150, 0, 0.14, "triangle", 0.1, 80), platsch: () => n(420, 0, 0.22, "sine", 0.07, 120),
        treffer: () => { n(240, 0, 0.2, "square", 0.05, 90); }, paket: () => { n(620, 0, 0.08, "triangle"); n(830, 0.07, 0.14, "triangle"); }, schild: () => n(520, 0, 0.3, "sine", 0.06, 1040), plopp: () => n(900, 0, 0.1, "sine", 0.08, 300),
        konfetti: () => { n(200, 0, 0.08, "square", 0.05); n(1200, 0.06, 0.2, "sine", 0.05, 500); }, schranke: () => { n(520, 0, 0.12, "triangle", 0.08); n(420, 0.13, 0.16, "triangle", 0.08); },
        richtig: () => n(780, 0, 0.18, "triangle", 0.08), weiter: () => n(360, 0, 0.18, "sine", 0.05), blitz: () => [660, 880, 1100, 1320].forEach((f, i) => n(f, i * 0.05, 0.14, "triangle", 0.08)),
        nitrobereit: () => n(1040, 0, 0.1, "sine", 0.04), nitro: () => { n(110, 0, 0.9, "sawtooth", 0.07, 900); n(220, 0.05, 0.7, "square", 0.025, 1400); }, knapp: () => n(700, 0, 0.16, "sine", 0.05, 1300), foto: () => { n(2100, 0, 0.05, "square", 0.05); n(1500, 0.06, 0.08, "square", 0.04); }, donner: () => { n(90, 0, 0.7, "sawtooth", 0.09, 40); },
        gefangen: () => [500, 700, 950].forEach((f, i) => n(f, i * 0.07, 0.14, "triangle", 0.09)), ziel: () => { n(520, 0, 0.2, "triangle"); n(650, 0.18, 0.3, "triangle"); }, sieg: () => [523, 659, 784, 1047].forEach((f, i) => n(f, i * 0.12, 0.26, "triangle", 0.09)),
      }[name] || (() => {}))();
    } catch (e) { /* Ton ist nicht wichtig */ }
  }

  // ================= Spielen =================
  // opt: { seed, level, gegner, fahrer, tempo, stand, bilder, rechnen, sammel: "knochen" oder "stern", tier, toene, manuell, onPunkte, onEnde }
  function starte(box, opt) {
    const doc = root.document, stand = opt.stand || standLesen({}), T = stand.tor, tag = opt.level === "tag", L = tag ? tagesLevel(stand, opt.datum) : LEVEL[opt.level || 0];
    const st = tag ? null : stand.level[L.id], fragen = T.an ? fragenQuelle(stand, opt) : null, stufe = grad(stand), wuerfel = zufall((opt.seed ^ 0x5bd1e995) >>> 0);
    const s = KART.neu(opt.seed, { L, gegner: opt.gegner, tempo: opt.tempo, siege: st && st.s === 3 ? 1 : 0, tor: T.an, form: T.form, frage: fragen, grad: stufe, wagen: wagenOffen(stand, T.wagen) ? T.wagen : "kart" });
    s.sek = T.sek;
    // Code-Koffer: im gemischten Modus bei jedem dritten Rennen, sonst immer
    const koffer = fragen && (T.form === "koffer" || (T.form === "mix" && wuerfel() < 0.34)) ? fragen.koffer(wuerfel) : null; let kofferOk = null;
    if (opt.fahrer) Object.assign(s.spieler, opt.fahrer);
    const canvas = box.querySelector("canvas.spielfeld"), platz = canvas.parentNode, bild = root.LN_KART_BILD.neu(canvas, s, opt);
    let laeuft = true, pausiert = false, abbruch = false, letzte = 0, rafId = 0;
    const eingabe = { richtung: 0, item: false }, gehalten = {};
    const lenke = () => { eingabe.richtung = (gehalten.rechts || gehalten.tippR ? 1 : 0) - (gehalten.links || gehalten.tippL ? 1 : 0); };
    // ---- Frage am Zahlentor ----
    let tafel = null, seit = 0, verspaetet = false;
    const jetzt = () => (root.performance && root.performance.now ? root.performance.now() : Date.now());
    function zeigeFrage() {
      const f = s.frage; verspaetet = false;
      tafel = doc.createElement("div"); tafel.className = "kart-frage" + (f.form === "janein" ? " janein" : ""); tafel.setAttribute("role", "dialog"); tafel.setAttribute("aria-label", "Zahlentor");
      tafel.innerHTML = `<small>${esc(f.hinweis)}</small><div class="kf-frage${f.frage.length > 5 ? " lang" : ""}">${esc(f.frage)}</div><div class="kf-zeit"><i></i></div><div class="kf-opt">${f.optionen.map((o, i) => `<button data-kf="${i}">${esc(o)}</button>`).join("")}</div>`;
      platz.appendChild(tafel);
      const balken = tafel.querySelector(".kf-zeit i"); balken.style.animationDuration = T.sek + "s";
      tafel.querySelectorAll("[data-kf]").forEach((b) => { const los = (e) => { e.preventDefault(); waehle(Number(b.getAttribute("data-kf"))); }; b.addEventListener("touchstart", los, { passive: false }); b.addEventListener("mousedown", los); b.addEventListener("click", los); });
      seit = jetzt();
    }
    function waehle(i) {
      if (!laeuft || pausiert || !tafel || !s.frage || s.frage.phase !== "frage") return;
      const f = KART.antworte(s, i, verspaetet ? 99 : (jetzt() - seit) / 1000, T.sek);
      tafel.classList.add("fertig");
      tafel.querySelectorAll("[data-kf]").forEach((b) => { const n = Number(b.getAttribute("data-kf")); b.disabled = true; if (n === f.richtig) b.classList.add("richtig"); else if (n === i) b.classList.add("daneben"); });
      const sek = f.sek < 60 ? f.sek.toFixed(1).replace(".", ",") + " s" : "";
      tafel.querySelector("small").textContent = f.super ? "Super-Blitz! " + sek : f.schnell ? "Blitz-Turbo! " + sek : f.ok ? "Richtig! " + sek : "Merk dir: " + f.loesung;
    }
    // Code am Start zeigen und im Ziel abfragen. Beide Male steht das Spiel.
    function zeigeCode(fertig) {
      pausiert = true; tafel = doc.createElement("div"); tafel.className = "kart-frage koffer"; tafel.setAttribute("role", "dialog"); tafel.setAttribute("aria-label", "Code-Koffer");
      tafel.innerHTML = `<small>💼 Merk dir den Code!</small><div class="kf-frage">${koffer.code}</div><p>Denk an deine zwei Bilder. Im Ziel öffnest du damit den Koffer.</p><div class="kf-opt"><button data-kf="ok">Gemerkt!</button></div>`;
      platz.appendChild(tafel); knopf(tafel, () => { tafelWeg(); pausiert = false; letzte = 0; fertig(); });
    }
    function frageCode(fertig) {
      tafel = doc.createElement("div"); tafel.className = "kart-frage koffer"; tafel.setAttribute("role", "dialog"); tafel.setAttribute("aria-label", "Code-Koffer");
      tafel.innerHTML = `<small>💼 Wie war der Code?</small><div class="kf-frage lang">? ? &nbsp; ? ?</div><div class="kf-opt">${koffer.optionen.map((o, i) => `<button data-kf="${i}">${o}</button>`).join("")}</div>`;
      platz.appendChild(tafel);
      knopf(tafel, (b) => { if (kofferOk !== null) return; const i = Number(b.getAttribute("data-kf")); kofferOk = i === koffer.richtig; tafel.querySelectorAll("[data-kf]").forEach((x) => { const n = Number(x.getAttribute("data-kf")); x.disabled = true; x.classList.add(n === koffer.richtig ? "richtig" : "daneben"); }); tafel.querySelector("small").textContent = kofferOk ? "Koffer geknackt!" : "Der Code war " + koffer.code; tafel.querySelector(".kf-frage").textContent = koffer.bilder; if (opt.toene !== false && !opt.manuell) klang(kofferOk ? "blitz" : "weiter"); root.setTimeout(fertig, kofferOk ? 1300 : 2600); });
    }
    function knopf(el, tun) { el.querySelectorAll("[data-kf]").forEach((b) => { let zu = false; const los = (e) => { e.preventDefault(); e.stopPropagation(); if (zu) return; zu = true; tun(b); }; b.addEventListener("click", los); }); }
    function tafelWeg() { if (tafel) { tafel.remove(); tafel = null; } }

    function zeichne() { bild.zeichne(); if (opt.onPunkte) opt.onPunkte(s); }
    function ende() {
      if (!laeuft) return; laeuft = false; cancelAnimationFrame(rafId); aufraeumen(); tafelWeg();
      if (s.fertig == null) abbruch = true;
      if (koffer && !abbruch && kofferOk === null) { frageCode(() => { tafelWeg(); melde(); }); return; }
      melde();
    }
    function melde() {
      if (opt.onEnde) opt.onEnde({ grad: stufe, tag, koffer: koffer && !abbruch ? kofferOk : null, ueberholt: s.ueberholt, knapp: s.knapp, schnitt: KART.blitzSchnitt(s), erwischt: s.erwischt, punkte: s.punkte, knochen: s.knochenZahl, wert: s.wert, grund: s.grund, zeitUm: !!s.zeitUm, rest: s.rest, etappen: s.etappen.filter((e) => e.ok).length, luftzeit: s.luftzeit, abstand: s.boss && s.boss.ziel != null ? Math.max(0, s.zielZeit - s.boss.ziel) : 0, platz: (s.art === "rennen" || s.art === "ko" || s.art === "duell") && !abbruch ? s.platz : 0, zeit: s.zielZeit, sterne: s.sterne, level: L.nr, art: s.art, gefangen: s.gefangen, getroffen: s.getroffen, tore: s.tore.length, kugeln: s.kugeln, tor: s.torStat, abbruch });
    }
    function schritt(ms) {
      if (!laeuft || pausiert) return;
      const n = Math.max(1, Math.round(ms / 16.67));
      for (let i = 0; i < n && !s.vorbei; i++) KART.schritt(s, ms / n / 1000, eingabe);
      if (s.frage && s.frage.phase === "frage" && !tafel) zeigeFrage();
      if (!s.frage && tafel) tafelWeg();
      if (s.frage && tafel && s.frage.phase === "frage" && (jetzt() - seit) / 1000 > 12) waehle(-1); // niemand bleibt am Tor hängen
      const toene = s.toene.splice(0); if (opt.toene !== false && !opt.manuell) toene.slice(0, 4).forEach(klang);
      zeichne();
      if (s.vorbei) ende();
    }
    function loop(ts) { if (!laeuft) return; const ms = letzte ? Math.min(50, ts - letzte) : 16; letzte = ts; schritt(ms); if (laeuft) rafId = requestAnimationFrame(loop); }
    // ---- Steuerung ----
    const weg = [], an = (el, ev, fn, o) => { el.addEventListener(ev, fn, o); weg.push(() => el.removeEventListener(ev, fn, o)); };
    const aktion = (a, los) => { if (!laeuft || pausiert) return; if (a === "item") { if (!los) eingabe.item = true; } else { gehalten[a] = !los; lenke(); } };
    box.querySelectorAll("[data-spiel]").forEach((b) => {
      const a = b.getAttribute("data-spiel");
      an(b, "touchstart", (e) => { e.preventDefault(); aktion(a); }, { passive: false }); an(b, "touchend", (e) => { e.preventDefault(); aktion(a, true); }, { passive: false }); an(b, "touchcancel", () => aktion(a, true));
      an(b, "mousedown", (e) => { e.preventDefault(); aktion(a); }); an(b, "mouseup", () => aktion(a, true)); an(b, "mouseleave", () => aktion(a, true));
    });
    // Finger auf der linken oder rechten Hälfte lenkt, ein Tipp oben in der Mitte benutzt das Item
    const amItem = (x, y) => { const r = canvas.getBoundingClientRect(); return Math.abs(x - r.left - r.width / 2) < r.width * 0.08 && y - r.top < r.width * 0.15; };
    const seiten = (e) => {
      if (e.cancelable) e.preventDefault();
      const r = canvas.getBoundingClientRect(); gehalten.tippL = gehalten.tippR = false;
      for (let i = 0; i < e.touches.length; i++) { const f = e.touches[i]; if (amItem(f.clientX, f.clientY)) { if (e.type === "touchstart") aktion("item"); continue; } if (f.clientX < r.left + r.width / 2) gehalten.tippL = true; else gehalten.tippR = true; }
      lenke();
    };
    for (const ev of ["touchstart", "touchmove", "touchend", "touchcancel"]) an(canvas, ev, seiten, { passive: false });
    let maus = false;
    const mausSeite = (e) => { if (!maus) return; const r = canvas.getBoundingClientRect(); gehalten.tippL = e.clientX < r.left + r.width / 2; gehalten.tippR = !gehalten.tippL; lenke(); };
    an(canvas, "mousedown", (e) => { if (amItem(e.clientX, e.clientY)) { aktion("item"); return; } maus = true; mausSeite(e); }); an(canvas, "mousemove", mausSeite);
    an(doc, "mouseup", () => { maus = false; gehalten.tippL = gehalten.tippR = false; lenke(); });
    const TASTEN = { ArrowLeft: "links", ArrowRight: "rechts", ArrowUp: "item", " ": "item" };
    an(doc, "keydown", (e) => { if (tafel && s.frage && /^[1-4]$/.test(e.key)) { waehle(Number(e.key) - 1); return; } const m = TASTEN[e.key]; if (!m) return; e.preventDefault(); if (m !== "item" || !e.repeat) aktion(m); });
    an(doc, "keyup", (e) => { const m = TASTEN[e.key]; if (m && m !== "item") aktion(m, true); });
    const loslassen = () => { for (const k of Object.keys(gehalten)) gehalten[k] = false; lenke(); };
    an(doc, "visibilitychange", () => { if (doc.visibilityState === "hidden") { pausiert = true; verspaetet = true; loslassen(); } });
    an(root, "resize", () => { bild.groesse(); zeichne(); });
    function aufraeumen() { weg.forEach((f) => f()); weg.length = 0; }
    bild.groesse(); zeichne();
    if (koffer && !opt.ohneKoffer) zeigeCode(() => {});
    if (!opt.manuell) rafId = requestAnimationFrame(loop);
    return {
      stopp() { laeuft = false; cancelAnimationFrame(rafId); aufraeumen(); tafelWeg(); },
      pause(p) { if (!p && tafel && !s.frage && s.fertig == null) return; pausiert = !!p; if (p) { verspaetet = true; loslassen(); } letzte = 0; },
      get pausiert() { return pausiert; },
      schritt, aktion, eingabe, waehle, zustand: () => s, ende,
    };
  }

  root.LN_KART = { offen, weltVon, neuestes, KARTWELT, WAGEN, GRADE, tagesLevel, garageSterne, grad, KART, LEVEL, STRECKEN, POKALE, ART, ITEMS, TOR, starte, auswahl, torSetzen, ergebnisHtml, eintragen, standLesen, sterneGesamt, fragenQuelle, rechenFrage, umriss, zufall };
  if (typeof module !== "undefined" && module.exports) module.exports = root.LN_KART;
})(typeof window !== "undefined" ? window : globalThis);
