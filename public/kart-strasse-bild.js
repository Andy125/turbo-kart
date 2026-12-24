// Turbo Kart zeichnen, Teil Straßenrennen: Die Straße wird Stück für Stück in echter Höhe gemalt, von hinten nach vorne.
// So verdeckt eine Kuppe, was dahinter liegt. Alle Autos, Häuser und Landschaften sind selbst entworfen.
// kart-bild.js ruft diese Datei auf und gibt die Zeichenhelfer mit.
(function (root) {
  "use strict";
  root.LN_KART_STRASSE = function (hilf) {
    const { kreis, oval, eck, kiste, strich, krone, hex, zufall, W } = hilf, PI2 = Math.PI * 2;
    // links/rechts: Gelände neben der Straße, hang: wie weit es außen steigt oder fällt. tief: Farbe unter Brücken und am Horizont
    const WELTEN = {
      skyline: { himmel: ["#0f0b33", "#a83f86"], tief: "#17153a", links: { a: "#2b2950", b: "#272548", hang: 0 }, rechts: { a: "#2b2950", b: "#272548", hang: 0 }, strasse: ["#40415c", "#3c3d57"], saum: "#5a577f", rand: ["#ff5fa2", "#f3f0ff"], linie: "#fff3b0", planke: "#7de3ff", fels: "#24224a", horizont: "stadt", farben: ["#2f2566", "#1c1744"], sterne: true, lampen: true, haus: { jede: 13, farben: ["#2f2d5c", "#38346b", "#252350", "#443a78"], licht: ["#ffd76a", "#7de3ff", "#ff9fd0", "#ffe9b0"], hoch: [70, 210] }, deko: [["reklame", 1], ["baum2", 2]] },
      kueste: { himmel: ["#5b3f8f", "#ffb27a"], tief: "#2b7fa8", links: { a: "#2f8fb8", b: "#2a86ae", hang: -46 }, rechts: { a: "#b98a5e", b: "#ad7f55", hang: 95 }, strasse: ["#6f6c7e", "#6a6779"], saum: "#e2c79a", rand: ["#ff7a5c", "#fff3dc"], linie: "#ffffff", planke: "#f3efe6", fels: "#9a6f4c", horizont: "meer", farben: ["#3a6f9e", "#ffb98f"], tiefsonne: true, deko: [["palme", 5], ["fels2", 3], ["leuchtturm", 0.35], ["busch", 3]] },
      weinberg: { himmel: ["#6fb7ec", "#ffeec4"], tief: "#8aa653", links: { a: "#93ad54", b: "#86a14a", hang: 26 }, rechts: { a: "#a4b45c", b: "#98a951", hang: -22 }, strasse: ["#8d8478", "#887f73"], saum: "#d8c48c", rand: ["#a83f5c", "#fff1d6"], linie: "#ffffff", planke: "", fels: "#8a7350", horizont: "huegel", farben: ["#b9c878", "#8fae5c"], deko: [["zypresse", 5], ["rebe", 8], ["landhaus", 0.5], ["heu", 1]] },
      pass: { himmel: ["#4d9de6", "#e4f3ff"], tief: "#6f9f78", links: { a: "#5f9a5c", b: "#568f54", hang: 120 }, rechts: { a: "#6aa566", b: "#5f995c", hang: -70 }, strasse: ["#767c8c", "#717787"], saum: "#c9cdb8", rand: ["#e2495b", "#ffffff"], linie: "#ffffff", planke: "#d5dae6", fels: "#7d8290", horizont: "berge", farben: ["#8fb4d8", "#5f86b0"], deko: [["tanne", 7], ["fels", 3], ["huette", 0.5]] },
      canyon: { himmel: ["#ff9d4f", "#ffe6b8"], tief: "#c9713f", links: { a: "#d07a45", b: "#c66f3c", hang: 90 }, rechts: { a: "#d9854c", b: "#cf7a43", hang: 60 }, strasse: ["#8a6f62", "#846a5d"], saum: "#edc089", rand: ["#8f2f2a", "#ffe2b5"], linie: "#fff3d6", planke: "", fels: "#a8502f", horizont: "tafelberge", farben: ["#d9814e", "#b4572f"], deko: [["kaktus", 4], ["fels2", 5], ["felsnadel", 1.4], ["agave", 2]] },
      autobahn: { himmel: ["#1f2a44", "#7f93a8"], tief: "#31485a", links: { a: "#3b5048", b: "#364a43", hang: 8 }, rechts: { a: "#3b5048", b: "#364a43", hang: 8 }, strasse: ["#4b5468", "#465064"], saum: "#7a8494", rand: ["#ffcf4d", "#3a4256"], linie: "#f3f6ff", planke: "#aeb9c9", fels: "#47525f", horizont: "stadt", farben: ["#33405c", "#273248"], lampen: true, haus: { jede: 40, farben: ["#46536a", "#3c485e", "#526078"], licht: ["#ffe9b0", "#cfe6ff"], hoch: [40, 90] }, deko: [["container", 3], ["kran", 0.6], ["baum2", 3]], schilder: true },
      regenwald: { himmel: ["#4f9c94", "#d5f0dc"], tief: "#2a7d8a", links: { a: "#2f8a4a", b: "#297f43", hang: 40 }, rechts: { a: "#35934f", b: "#2f8848", hang: -16 }, strasse: ["#5f6b66", "#5a6661"], saum: "#8f9a68", rand: ["#e9b63c", "#4a3b2c"], linie: "#f0f6e6", planke: "", fels: "#4d6b52", horizont: "wald", farben: ["#4fa37a", "#2b7d58"], deko: [["dschungelbaum", 7], ["farn", 6], ["bluete", 2]] },
      fjord: { himmel: ["#0c1c42", "#5f9fc4"], tief: "#1f5078", links: { a: "#dbe9f6", b: "#cfe0f0", hang: 105 }, rechts: { a: "#24587f", b: "#205177", hang: -50 }, strasse: ["#a9bcd2", "#a2b6cd"], saum: "#f3f9ff", rand: ["#2f6fc0", "#ffffff"], linie: "#5f7fa8", planke: "#8fa8c4", fels: "#5f7590", horizont: "berge", farben: ["#4a7099", "#335577"], sterne: true, polarlicht: true, deko: [["tanne", 6], ["eisblock", 2], ["fels", 2], ["huette", 0.4]] },
      neon: { himmel: ["#12063a", "#d0358f"], tief: "#0f4a6b", links: { a: "#1d1848", b: "#191440", hang: 0 }, rechts: { a: "#14567a", b: "#124e70", hang: -14 }, strasse: ["#2f2b58", "#2b2752"], saum: "#4a3f8a", rand: ["#19e3d2", "#ff4fb0"], linie: "#19e3d2", planke: "#ff4fb0", fels: "#1f1a4c", horizont: "stadt", farben: ["#3b1f78", "#210f4c"], sterne: true, lampen: true, haus: { jede: 15, farben: ["#241c58", "#2f2270", "#1c1648"], licht: ["#19e3d2", "#ff4fb0", "#ffe14d"], hoch: [60, 180] }, deko: [["neonpalme", 4], ["reklame", 1.4]] },
      himmel: { himmel: ["#6a5cd6", "#ffc4d4"], tief: "#a9b8ee", links: { a: "#c7b7ea", b: "#beade4", hang: -24 }, rechts: { a: "#d3bfe8", b: "#c9b4e1", hang: 34 }, strasse: ["#7f7aa6", "#7a75a1"], saum: "#ece2f8", rand: ["#ff8fb1", "#ffffff"], linie: "#ffffff", planke: "#fff6fb", fels: "#8f82b8", horizont: "wolken", farben: ["#ffe3ee", "#e6d9fb"], deko: [["wolke", 4], ["kirschbaum", 5], ["heissluft", 0.8], ["fels", 1.4]] },
    };

    // ================= Neue Bilder =================
    const PKW = ["#e8505b", "#3f86e0", "#f0f0f5", "#f2b632", "#4bb07a"];
    const auto = (farbe, vorne) => [22, 19, (c) => {
      for (const a of [-1, 1]) kiste(c, a * 7 - 2, -4, 4, 4.2, 1.2, "#1d1b2a");
      eck(c, [[-7.4, -10], [-5.4, -17], [5.4, -17], [7.4, -10]], farbe); eck(c, [[-6.2, -10.4], [-4.7, -15.8], [4.7, -15.8], [6.2, -10.4]], vorne ? "#bfe6ff" : "#33405e");
      kiste(c, -9.6, -10.8, 19.2, 8, 2.4, farbe); kiste(c, -9.6, -5, 19.2, 2.4, 1, "rgba(0,0,0,.22)"); kiste(c, -8.4, -10.2, 16.8, 1.1, 0.5, "rgba(255,255,255,.4)");
      for (const a of [-1, 1]) kiste(c, a * 7.4 - 1.8, -8.6, 3.6, 2.4, 0.9, vorne ? "#fff6c9" : "#ff3f4f"); kiste(c, -2.8, -6.2, 5.6, 2, 0.4, "#ffffff"); if (vorne) kiste(c, -4.4, -8.4, 8.8, 1.4, 0.6, "#2b2a3c");
    }];
    const gross = (farbe, hoch, vorne, fenster) => [26, hoch + 3, (c) => {
      for (const a of [-1, 1]) kiste(c, a * 8 - 2.4, -4, 4.8, 4.2, 1.2, "#1d1b2a");
      kiste(c, -11, -hoch, 22, hoch - 2, 2, farbe); kiste(c, -11, -hoch, 22, 2.4, 1.2, "rgba(255,255,255,.35)"); kiste(c, -11, -5.4, 22, 3.2, 1, "rgba(0,0,0,.3)");
      if (vorne) { kiste(c, -9, -hoch + 4, 18, 9, 1.6, "#bfe6ff"); for (const a of [-1, 1]) kiste(c, a * 8.4 - 1.8, -7.6, 3.6, 2.4, 0.9, "#fff6c9"); }
      else { if (fenster) kiste(c, -8.6, -hoch + 4, 17.2, 8, 1.4, "#33405e"); else { strich(c, [[0, -hoch + 3], [0, -6]], "rgba(0,0,0,.25)", 0.8); eck(c, [[-7, -hoch + 7], [-1.6, -hoch + 7], [-4.3, -hoch + 12]], "rgba(255,255,255,.75)"); } for (const a of [-1, 1]) kiste(c, a * 8.8 - 1.4, -9.4, 2.8, 3, 0.8, "#ff3f4f"); }
    }];
    const BILDER = {
      transporterh: gross("#7fb7d6", 21, false), transporterv: gross("#7fb7d6", 21, true), lasterh: gross("#e98a4a", 29, false), lasterv: gross("#e98a4a", 29, true), bush: gross("#5fbf8f", 27, false, true), busv: gross("#5fbf8f", 27, true),
      strassenlampe: [30, 62, (c) => { strich(c, [[-9, 0], [-9, -52]], "#8a88a8", 1.5); strich(c, [[-9, -52], [-4, -58], [6, -58]], "#8a88a8", 1.3); const g = c.createRadialGradient(6, -56, 0, 6, -56, 9); g.addColorStop(0, "rgba(255,240,190,.95)"); g.addColorStop(1, "rgba(255,230,150,0)"); c.fillStyle = g; c.fillRect(-3, -62, 18, 16); kiste(c, 2, -58.6, 8, 2, 0.8, "#fff6d6"); }],
      reklame: [44, 50, (c) => { for (const x of [-12, 12]) strich(c, [[x, 0], [x, -20]], "#6f6b94", 1.8); kiste(c, -20, -48, 40, 28, 2.4, "#ff4fb0"); kiste(c, -18.4, -46.4, 36.8, 24.8, 1.8, "#1b1640"); kreis(c, -8, -34, 7, "#ffe14d"); eck(c, [[2, -41], [15, -34], [2, -27]], "#19e3d2"); strich(c, [[-15, -25], [15, -25]], "#ff4fb0", 1); }],
      pfeil: [22, 22, (c) => { strich(c, [[-6, 0], [-6, -8]], "#8a88a8", 1.4); strich(c, [[6, 0], [6, -8]], "#8a88a8", 1.4); kiste(c, -10, -21, 20, 14, 1.6, "#ffffff"); kiste(c, -9, -20, 18, 12, 1.2, "#e2344b"); for (const x of [-6, 1]) eck(c, [[x, -18.4], [x + 3, -18.4], [x + 6, -14], [x + 3, -9.6], [x, -9.6], [x + 3, -14]], "#ffffff"); }],
      leuchtturm: [34, 84, (c) => { eck(c, [[-10, 0], [10, 0], [6.6, -62], [-6.6, -62]], "#ffffff"); for (let i = 0; i < 3; i++) { const y = -10 - i * 20, b = 9.4 - i * 1.1; eck(c, [[-b, y], [b, y], [b - 0.55, y - 10], [-b + 0.55, y - 10]], "#e2495b"); } kiste(c, -8.6, -66, 17.2, 4, 1, "#5a5f7c"); kiste(c, -5, -76, 10, 10, 1.4, "#fff2a8"); eck(c, [[-7, -76], [7, -76], [0, -83]], "#e2495b"); }],
      zypresse: [16, 48, (c) => { kiste(c, -1.4, -6, 2.8, 6, 0.8, "#6b4a30"); oval(c, 0, -25, 6, 21, "#2f6b45"); oval(c, -1.8, -28, 2.8, 15, "#40855a"); }],
      rebe: [30, 14, (c) => { for (const x of [-11, 0, 11]) { strich(c, [[x, 0], [x, -9]], "#7a5a3c", 1.2); krone(c, x, -8.4, 4.4, "#4f8a3c", "#64a14c", "#86bd66"); for (const [a, b] of [[-1.6, -5], [1, -4], [0, -6.4]]) kreis(c, x + a, b, 1.1, "#7b3f8f"); } }],
      landhaus: [46, 34, (c) => { kiste(c, -18, -19, 36, 19, 0.6, "#f3dcae"); eck(c, [[-21, -18], [21, -18], [13, -29], [-13, -29]], "#c4633f"); kiste(c, -3, -10, 6, 10, 2.8, "#7a4a30"); for (const x of [-12, 9]) { kiste(c, x - 2.4, -14, 5.4, 6, 0.5, "#6f9fc0"); kiste(c, x - 4.2, -14, 1.6, 6, 0.3, "#4f8a5c"); kiste(c, x + 3.2, -14, 1.6, 6, 0.3, "#4f8a5c"); } }],
      huette: [38, 30, (c) => { kiste(c, -14, -15, 28, 15, 0.6, "#8f5f3c"); for (let i = 1; i < 5; i++) strich(c, [[-14, -i * 3], [14, -i * 3]], "#774c2e", 0.6); eck(c, [[-18, -13], [0, -28], [18, -13], [15, -11.6], [0, -24], [-15, -11.6]], "#f2f8ff"); kiste(c, -3, -9, 6, 9, 0.6, "#5a3822"); kiste(c, 5, -11, 5, 5, 0.5, "#ffe08a"); }],
      felsnadel: [30, 74, (c) => { eck(c, [[-12, 0], [-9, -30], [-11, -52], [-3, -72], [6, -66], [9, -40], [12, 0]], "#b4572f"); eck(c, [[-12, 0], [-9, -30], [-11, -52], [-3, -72], [-2, -40], [-4, 0]], "#d07a48"); for (const y of [-18, -36, -54]) strich(c, [[-9, y], [9, y + 2]], "rgba(110,45,25,.4)", 1.4); }],
      container: [42, 30, (c) => { for (const [x, y, f] of [[-19, 0, "#d9534f"], [0.6, 0, "#3f86e0"], [-10, -14, "#f2b632"]]) { kiste(c, x, y - 13.4, 19, 13.4, 0.6, f); for (let i = 1; i < 7; i++) strich(c, [[x + i * 2.7, y - 12.4], [x + i * 2.7, y - 1]], "rgba(0,0,0,.18)", 0.7); } }],
      kran: [54, 92, (c) => { for (const x of [-9, 9]) strich(c, [[x, 0], [x * 0.6, -70]], "#f2b632", 2.4); for (let i = 0; i < 5; i++) strich(c, [[-8 + i * 0.5, -i * 14], [8 - i * 0.6, -(i + 1) * 14]], "#d99a1c", 1.2); strich(c, [[-20, -70], [25, -78]], "#f2b632", 3); strich(c, [[0, -70], [0, -88], [25, -78]], "#f2b632", 1.4); strich(c, [[20, -77], [20, -50]], "#c9c7da", 0.8); kiste(c, 15, -50, 10, 7, 0.6, "#3f86e0"); kreis(c, 0, -88, 1.8, "#ff3f4f"); }],
      neonpalme: [38, 46, (c) => { c.strokeStyle = "#ff4fb0"; c.lineWidth = 2; c.lineCap = "round"; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-3, -18, 3, -34); c.stroke(); for (const [x, y] of [[-15, -30], [18, -29], [-11, -42], [15, -42], [3, -45]]) { c.strokeStyle = "#19e3d2"; c.beginPath(); c.moveTo(3, -34); c.quadraticCurveTo((x + 3) / 2, y - 7, x, y); c.stroke(); } }],
      kirschbaum: [36, 42, (c) => { kiste(c, -2, -16, 4, 16, 1.5, "#6b4a48"); krone(c, -7, -21, 8.5, "#f08fb4", "#f8aecb", "#ffd0e2"); krone(c, 7, -21, 8.5, "#ea82aa", "#f4a2c2", "#ffc6dc"); krone(c, 0, -30, 10, "#f59abd", "#fbb8d2", "#ffdceb"); }],
      schilderbruecke: [10, 10, () => {}],
    };
    PKW.forEach((f, i) => { BILDER["pkw" + i + "h"] = auto(f, false); BILDER["pkw" + i + "v"] = auto(f, true); });

    // Zwanzig weitere Landschaften: Farben und Bilder stehen in kart-reise-bild.js und kart-welttour-bild.js
    const R0 = root.LN_KART_REISE(hilf), R1 = root.LN_KART_WELTTOUR(hilf); Object.assign(WELTEN, R0.WELTEN, R1.WELTEN); Object.assign(BILDER, R0.BILDER, R1.BILDER);
    const reise = { horizont: (art, h) => { R0.horizont(art, h); R1.horizont(art, h); }, himmel: (T, b) => { R0.himmel(T, b); R1.himmel(T, b); } };

    // ================= Deko entlang der Strecke =================
    function deko(S) {
      const T = WELTEN[S.id], N = S.N, r = zufall(N * 17 + 3), aus = [], sg = S.spiegel ? -1 : 1;
      const drin = (l, i, m) => l.some((b) => { const e = (i - b.a + N) % N; return e < b.l + m || N - e < m; });
      const seite = (q) => (q * sg < 0 ? T.links : T.rechts), summe = T.deko.reduce((n, d) => n + d[1], 0);
      const setze = (i, q, art, g, um) => { i = ((Math.round(i) % N) + N) % N; const o = root.LN_KART.KART.ort(S, i, q), h = (seite(q).hang * Math.max(0, Math.abs(q) - S.halb[i] - 13)) / 300 + (T.schwebt ? r() * 90 - 52 : 0); aus.push({ i, x: o.x, y: o.y, e: o.e + h, art, g, um }); };
      if (T.haus) for (const s of [-1, 1]) for (let i = 6 + (s > 0 ? 5 : 0); i < N - 8; ) {
        const l = Math.round(8 + r() * 6), frei = !drin(S.tunnel, i, 10) && !drin(S.bruecke, i, 12) && !drin(S.rampen.map((x) => ({ a: x.i, l: 6 })), i, 0), innen = S.ks[i] * s > 0.0025 || S.ks[(i + l) % N] * s > 0.0025;
        if (frei && !innen) { const h = T.haus.hoch[0] + r() * r() * (T.haus.hoch[1] - T.haus.hoch[0]); aus.push({ haus: true, i, l, q: s * (S.halb[i] + 34 + r() * 20), tief: 50 + r() * 40, hoch: h, farbe: T.haus.farben[Math.floor(r() * T.haus.farben.length)], licht: T.haus.licht[Math.floor(r() * T.haus.licht.length)], neon: r() < 0.3 }); }
        i += Math.max(l + 2, Math.round(T.haus.jede * (0.7 + r() * 0.7)));
      }
      const jede = T.haus ? 11 : 5;
      for (let i = 4; i < N; i += jede) for (const s of [-1, 1]) {
        if (r() < 0.22 || (!T.glas && drin(S.tunnel, i, 5)) || (drin(S.bruecke, i, 3))) continue;
        let z = r() * summe, art = T.deko[0][0]; for (const d of T.deko) { z -= d[1]; if (z <= 0) { art = d[0]; break; } }
        const wasser = seite(s).hang < -40 || (S.id === "neon" && s * sg > 0); if (wasser && art !== "leuchtturm" && r() < 0.75) continue;
        const innen = S.ks[i] * s > 0.003, weit = innen ? 40 : 190; setze(i + r() * 3, s * (S.halb[i] + 28 + hilf.breite(art) * 0.5 + r() * r() * weit), art, 0.95 + r() * 0.5, r() < 0.5);
      }
      if (T.lampen) for (let i = 10; i < N; i += 24) if (!drin(S.tunnel, i, 2)) for (const s of [-1, 1]) setze(i + (s > 0 ? 12 : 0), s * (S.halb[i] + 17), "strassenlampe", 1, s > 0);
      // Pfeiltafeln außen an engen Kurven
      for (let i = 0; i < N; i += 8) { const k = S.ks[i]; if (Math.abs(k) > 0.0045 && !drin(S.tunnel, i, 1)) setze(i, -Math.sign(k) * (S.halb[i] + 22), "pfeil", 1.15, k < 0); }
      return aus;
    }

    // ================= Straße in echter Höhe =================
    const misch = {};
    function dunst(farbe, ziel, stufe) { const key = farbe + ziel + stufe; if (misch[key]) return misch[key]; const a = hex(farbe), b = hex(ziel), u = stufe / 8; return (misch[key] = `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * u)).join(",")})`); }
    function strasse(u) {
      const { c, S, T, F, HY, cx, cy, fx, fy, rx, ry, camZ, liste, t, mitte, H: BH } = u, N = S.N, P = S.pts, sg = S.spiegel ? -1 : 1, L = sg > 0 ? T.links : T.rechts, R = sg > 0 ? T.rechts : T.links, fern = T.himmel[1];
      if (!S.nx) { S.nx = new Float32Array(N); S.ny = new Float32Array(N); for (let i = 0; i < N; i++) { S.nx[i] = -Math.sin(P[i].w); S.ny[i] = Math.cos(P[i].w); } }
      const NB = u.nebel ? (u.s.wetter === "nebel" ? [80, 46] : [170, 80]) : [330, 150], glas = !!T.glas;
      if (T.schwebt) (T.unten ? R1[T.unten] : R0.erde)({ c, W, HY, H: BH, t }); else { c.fillStyle = dunst(T.tief, fern, u.nebel ? 6 : 2); c.fillRect(-10, HY, W + 20, BH - HY + 12); }
      const g0 = c.createLinearGradient(0, HY, 0, HY + 46); if (!T.schwebt) { g0.addColorStop(0, `rgba(${hex(fern).join(",")},.95)`); g0.addColorStop(1, `rgba(${hex(fern).join(",")},0)`); c.fillStyle = g0; c.fillRect(-10, HY - 1, W + 20, 48); }
      const schnitt = (j) => { const i = ((j % N) + N) % N, p = P[i], ax = p.x - cx, ay = p.y - cy; return { i, z: ax * fx + ay * fy, x: ax * rx + ay * ry, dz: S.nx[i] * fx + S.ny[i] * fy, dx: S.nx[i] * rx + S.ny[i] * ry, e: S.e[i], H: S.halb[i], k: S.ks[i] }; };
      const pt = (C, q, h) => { const z = Math.max(9, C.z + C.dz * q), k = F / z; return [W / 2 + (C.x + C.dx * q) * k, HY + (camZ - C.e - h) * k]; };
      // Fläche, die bis hinter die Kamera reicht: vorher sauber abschneiden, sonst verzerrt sie das Bild
      const NAH = 9, tiefe = (C, q) => C.z + C.dz * q;
      const schneide = (P3, f) => {
        const aus = []; for (let i = 0; i < P3.length; i++) { const [C, q, h] = P3[i], [C2, q2, h2] = P3[(i + 1) % P3.length], z = tiefe(C, q), z2 = tiefe(C2, q2), x = C.x + C.dx * q, x2 = C2.x + C2.dx * q2, y = camZ - C.e - h, y2 = camZ - C2.e - h2; if (z >= NAH) aus.push([W / 2 + (x * F) / z, HY + (y * F) / z]); if ((z >= NAH) !== (z2 >= NAH)) { const v = (NAH - z) / (z2 - z), k = F / NAH; aus.push([W / 2 + (x + (x2 - x) * v) * k, HY + (y + (y2 - y) * v) * k]); } }
        if (aus.length > 2) eck(c, aus, f);
      };
      const vorKamera = (A, B, q0, q1) => tiefe(A, q0) >= NAH && tiefe(A, q1) >= NAH && tiefe(B, q0) >= NAH && tiefe(B, q1) >= NAH;
      const vier = (A, B, q0, q1, h0, h1, f) => { if (!vorKamera(A, B, q0, q1)) { schneide([[A, q0, h0], [A, q1, h1], [B, q1, h1], [B, q0, h0]], f); return; } const a = pt(A, q0, h0), b = pt(A, q1, h1), d = pt(B, q1, h1), e = pt(B, q0, h0); c.fillStyle = f; c.beginPath(); c.moveTo(a[0], a[1] + 0.5); c.lineTo(b[0], b[1] + 0.5); c.lineTo(d[0], d[1] - 0.5); c.lineTo(e[0], e[1] - 0.5); c.closePath(); c.fill(); };
      const in_ = (l, i) => { for (const b of l) { const e = (i - b.a + N) % N; if (e < b.l) return { e, l: b.l }; } return null; };
      const weit = (C, s) => (C.k * s > 0.0012 ? Math.min(330, Math.max(C.H + 22, 0.78 / Math.abs(C.k))) : 330);
      const start = mitte - 5; let A = schnitt(start);
      for (let j = start; j < mitte + 262; ) {
        const st = j - mitte < 36 ? 2 : j - mitte < 110 ? 3 : 5, B = schnitt(j + st), a = A, b = B, i = a.i; j += st; A = B;
        if (Math.max(a.z, b.z) < 8) continue;
        const z = Math.max(a.z, b.z), nah = Math.min(a.z, b.z), d = Math.max(0, Math.min(7, Math.floor((nah - NB[0]) / NB[1]))), wechsel = Math.floor(i / 9) % 2, tun = in_(S.tunnel, i), br = in_(S.bruecke, i);
        liste.push({ z: z + 0.01, f: () => {
          const D = tun && !glas ? 0 : d, F1 = (f) => dunst(f, fern, D), H0 = a.H + 13;
          if (!br && !T.schwebt && (!tun || glas)) {
            const wl = [weit(a, -1), weit(b, -1)], wr = [weit(a, 1), weit(b, 1)], hl = (w) => (L.hang * (w - H0)) / 300, hr = (w) => (R.hang * (w - H0)) / 300;
            const gel = (s, w, h, f) => { if (!vorKamera(a, b, s * H0, s * w[0]) || tiefe(b, s * w[1]) < NAH) { schneide([[a, s * H0, 0], [a, s * w[0], h(w[0])], [b, s * w[1], h(w[1])], [b, s * (b.H + 13), 0]], f); return; } const p = pt(a, s * H0, 0), q = pt(a, s * w[0], h(w[0])), v = pt(b, s * w[1], h(w[1])), m = pt(b, s * (b.H + 13), 0); c.fillStyle = f; c.beginPath(); c.moveTo(p[0], p[1] + 0.6); c.lineTo(q[0], q[1] + 0.6); c.lineTo(v[0], v[1] - 0.6); c.lineTo(m[0], m[1] - 0.6); c.closePath(); c.fill(); };
            const bunt = T.streifen && T.streifen[Math.floor(i / 7) % T.streifen.length], heiss = (Q) => (T.glut && Q.a === "#ff7a2b" && (i * 7) % 5 === Math.floor(t * 1.5) % 5 ? "#ffb347" : wechsel ? Q.a : Q.b);
            gel(-1, wl, hl, F1(bunt || heiss(L))); gel(1, wr, hr, F1(bunt || heiss(R)));
            if (bunt && z < 700) for (const s of [-1, 1]) vier(a, b, s * H0, s * (H0 + 15), 0.2, 0.2, F1("#6fae52"));
          }
          if (br || T.schwebt) { for (const s of [-1, 1]) vier(a, b, s * H0, s * H0, 0, -16, F1(T.fels)); }
          if (T.geruest && i % 16 < st && z > 60) for (const s of [-1, 1]) { const o = pt(a, s * H0 * 0.86, -14), u = pt(a, s * H0 * 1.04, -230); strich(c, [o, u], F1(T.geruest), Math.max(0.8, (5 * F) / z)); }
          vier(a, b, -H0, H0, 0, 0, F1(T.saum));
          if (z < 900) for (const s of [-1, 1]) vier(a, b, s * (a.H - 1), s * (a.H + 6), 0, 0, F1(T.rand[Math.floor(i / 4) % 2]));
          vier(a, b, -a.H, a.H, 0, 0, tun && !glas ? (wechsel ? "#4a4860" : "#464459") : F1(T.strasse[wechsel]));
          for (const x of u.felder) { const e = (i - x.a + N) % N; if (e < x.l) vier(a, b, x.q0, x.q1, 0, 0, typeof x.farbe === "function" ? x.farbe(e, i) : x.farbe); }
          if (z < 640) {
            const M = (q, b2, f) => vier(a, b, q - b2, q + b2, 0, 0, f), li = F1(T.linie);
            if (S.daten.verkehr && S.daten.verkehr.gegen) { M(-2.2, 0.9, li); M(2.2, 0.9, li); } else if (i % 12 < 6) M(0, 1.1, li);
            if (i % 12 < 6) { M(-a.H * 0.5, 0.9, li); M(a.H * 0.5, 0.9, li); }
            for (const s of [-1, 1]) M(s * (a.H - 5), 0.8, li);
          }
          const frei = (q) => a.z + a.dz * q > 13 && b.z + b.dz * q > 13; // nichts malen, was neben oder hinter der Kamera liegt
          if (T.planke && (!tun || glas) && z < 760) for (const s of [-1, 1]) { if (!frei(s * (H0 + 1))) continue; vier(a, b, s * (H0 + 1), s * (H0 + 1), 5, 9.4, F1(T.planke)); if (z < 420 && i % 6 < st) { const p = pt(a, s * (H0 + 1), 0), q = pt(a, s * (H0 + 1), 6); strich(c, [p, q], F1(T.fels), Math.max(0.6, (1.3 * F) / Math.max(20, a.z))); } }
          if (br) for (const s of [-1, 1]) {
            if (!frei(s * (H0 + 4)) || !frei(-s * (H0 + 4))) continue;
            const seil = (e) => { const v = ((e % 44) + 44) % 44 / 44; return 13 + 62 * (2 * v - 1) * (2 * v - 1); }, q = s * (H0 + 4), p0 = pt(a, q, seil(br.e)), p1 = pt(b, q, seil(br.e + st)), dick = Math.max(0.8, (2 * F) / Math.max(30, a.z));
            strich(c, [p0, p1], F1(T.planke || "#e8e4f4"), dick); if (z < 700 && br.e % 6 < st) strich(c, [pt(a, q, 0), p0], F1(T.planke || "#e8e4f4"), dick * 0.45);
            if (br.e % 44 < st && a.z > 14) { const f = F1(T.rand[0]); strich(c, [pt(a, q, -10), pt(a, q, 82)], f, (6 * F) / a.z); if (s > 0) strich(c, [pt(a, -q, 78), pt(a, q, 78)], f, (5 * F) / a.z); }
          }
          if (tun && glas) {
            const TH = 62, rippe = tun.e % 12 < st, f = rippe ? F1(T.planke) : T.glas + (wechsel ? ".13)" : ".08)");
            for (const s of [-1, 1]) if (frei(s * H0)) { vier(a, b, s * H0, s * (H0 + 2), 0, TH * 0.72, f); vier(a, b, s * (H0 + 2), s * H0 * 0.6, TH * 0.72, TH, f); }
            vier(a, b, -H0 * 0.6, H0 * 0.6, TH, TH, f);
          } else if (tun) {
            const RF = T.tunnel || ["#5f5c78", "#58556f", "#403d57", "#3b3851"], hell = RF[wechsel ? 0 : 1], TH = 60;
            for (const s of [-1, 1]) { vier(a, b, s * H0, s * (H0 + 2), 0, TH * 0.72, hell); vier(a, b, s * (H0 + 2), s * H0 * 0.66, TH * 0.72, TH, T.tunnel ? RF[wechsel ? 1 : 2] : wechsel ? "#4e4b66" : "#48455f"); if (i % 14 < 5) vier(a, b, s * (H0 + 1.2), s * (H0 + 1.4), TH * 0.56, TH * 0.66, T.sterne ? "#7de3ff" : "#ffe08a"); }
            vier(a, b, -H0 * 0.66, H0 * 0.66, TH, TH, RF[wechsel ? 2 : 3]); if (i % 14 < 5) vier(a, b, -5, 5, TH - 0.5, TH - 0.5, "#fff3c9");
          }
        } });
      }
      // Tunnelportale: Felswand mit Öffnung
      for (const b of S.tunnel) { const e = (b.a - mitte + N) % N; if (e > 250) continue; const C = schnitt(b.a); if (C.z < 12) continue; liste.push({ z: C.z - 0.5, f: () => {
        const d = Math.max(0, Math.min(6, Math.floor((C.z - NB[0]) / NB[1]))), H0 = C.H + 13, f = dunst(T.fels, fern, d), rahmen = dunst(T.rand[0], fern, d);
        const aussen = [[-H0 - 230, -40], [-H0 - 230, 40], [-H0 - 90, 118], [0, 142], [H0 + 90, 118], [H0 + 230, 40], [H0 + 230, -40]].map((q) => pt(C, q[0], q[1])), innen = (m) => [[-H0 - m, -2], [-H0 - m, 43 + m], [-H0 * 0.66, 60 + m], [H0 * 0.66, 60 + m], [H0 + m, 43 + m], [H0 + m, -2]].map((q) => pt(C, q[0], q[1]));
        const loch = (a, i2, f2) => { c.fillStyle = f2; c.beginPath(); a.forEach((q, k) => (k ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); i2.forEach((q, k) => (k ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); c.fill("evenodd"); };
        if (!glas) loch(aussen, innen(3), f); loch(innen(9), innen(1), rahmen);
      } }); }
      // Häuser als Quader mit leuchtenden Fensterreihen
      for (const h of u.deko) if (h.haus) {
        const e = (h.i - mitte + N) % N; if (e > 235 && e < N - h.l) continue; const A2 = schnitt(h.i), B2 = schnitt(h.i + h.l), s = Math.sign(h.q); if (B2.z < 14) continue;
        const zz = Math.max(10, A2.z + A2.dz * h.q); if (zz > 1500) continue;
        liste.push({ z: zz, f: () => {
          const d = Math.max(0, Math.min(6, Math.floor((zz - 330) / 160))), q1 = h.q + s * h.tief, top = Math.max(A2.e, B2.e) + h.hoch, wand = (X, Y, qa, qb, f, reihen) => {
            const p = pt(X, qa, -20), q = pt(X, qa, top - X.e), v = pt(Y, qb, top - Y.e), m = pt(Y, qb, -20); eck(c, [p, q, v, m], f);
            const n = Math.min(reihen, Math.floor(h.hoch / 15)); if (zz > 1000 || n < 1) return;
            for (let k = 0; k < n; k++) { const hh = h.hoch - 9 - k * 14, sp2 = zz < 420 ? 4 : 2; for (let w = 0; w < sp2; w++) { if ((h.i * 7 + k * 5 + w * 3) % 4 === 0) continue; const w0 = (w + 0.18) / sp2, w1 = (w + 0.78) / sp2, P2 = (wx, hq) => { const o = pt(X, qa, hq), o2 = pt(Y, qb, hq); return [o[0] + (o2[0] - o[0]) * wx, o[1] + (o2[1] - o[1]) * wx]; }; eck(c, [P2(w0, hh), P2(w1, hh), P2(w1, hh - 6.5), P2(w0, hh - 6.5)], dunst((h.i + k * 3 + w) % 5 === 0 ? "#ffffff" : h.licht, fern, d)); } }
          };
          if (A2.z > 10) wand(A2, A2, h.q, q1, dunst(h.farbe, "#000000", 2), 9); wand(A2, B2, h.q, h.q, dunst(h.farbe, fern, d), 9);
          if (T.haus.dach) {
            const qm = (h.q + q1) / 2, dachf = dunst(T.haus.dach[h.i % T.haus.dach.length], fern, d), hoehe = Math.min(34, h.tief * 0.5), P = (X, q, y) => pt(X, q, y - X.e), e1 = P(A2, h.q - s * 3, top - 1), e2 = P(B2, h.q - s * 3, top - 1), f1 = P(A2, qm, top + hoehe), f2 = P(B2, qm, top + hoehe);
            if (A2.z > 10) eck(c, [P(A2, h.q, top), f1, P(A2, q1, top)], dunst(h.farbe, "#000000", 2)); eck(c, [e1, e2, f2, f1], dachf);
            if (T.haus.fachwerk && zz < 520 && h.i % 3 === 0 && A2.z > 12) { const br2 = dunst("#6b4632", fern, d), dk = Math.max(0.8, (1.7 * F) / zz), wy = (y) => [P(A2, h.q, top - y), P(B2, h.q, top - y)]; for (const y of [1, 15, 29]) strich(c, wy(y), br2, dk); const [o1, o2] = wy(1), [u1, u2] = wy(29), m2 = (p, q, w) => [p[0] + (q[0] - p[0]) * w, p[1] + (q[1] - p[1]) * w]; for (const w of [0, 0.5, 1]) strich(c, [m2(o1, o2, w), m2(u1, u2, w)], br2, dk); }
          }
          if (h.neon && !T.haus.dach && !T.haus.flach && zz < 900) { const a = pt(A2, h.q - s, top - A2.e - 4), b2 = pt(A2, h.q - s, top - A2.e - h.hoch * 0.55); strich(c, [a, b2], h.licht, Math.max(1, (3 * F) / zz)); }
        } });
      }
    }

    // ================= Autos der Garage, von hinten =================
    function wagen(c, f, sch, t) {
      const form = f.wagen, farbe = f.spieler ? { flitzer: "#ff5a4f", kugel: "#ffc23c", keil: "#2f6fe0", gleiter: "#2fc7b2", stachel: "#ff6fae", gold: "#f2b01e", feuer: "#e8412a", komet: "#5b6cff", panther: "#2e2a48", sternschnuppe: "#ff8fd0" }[form] : f.farbe, dunkel = "rgba(0,0,0,.24)", x = sch * 0.35, schwebt = form === "gleiter";
      if (schwebt) { const g = 0.7 + 0.3 * Math.sin(t * 9); oval(c, x, -0.4, 10.5, 1.8, `rgba(125,249,255,${(0.75 * g).toFixed(2)})`); for (const a of [-1, 1]) oval(c, a * 6.6 + x, -1.2, 3.4, 1.3, "#e8fdff"); }
      else for (const a of [-1, 1]) { kiste(c, a * 8 - 2.3 + x * 0.6, -5.4, 4.6, 5.6, 1.5, "#1d1b2a"); for (let i = 0; i < 3; i++) { const u = ((t * f.v * 0.06 + i / 3) % 1) * 4.8; c.fillStyle = "#3b384c"; c.fillRect(a * 8 - 1.9 + x * 0.6, -5.2 + u, 3.8, 0.7); } }
      const y = schwebt ? -1.6 : 0, W2 = form === "kugel" ? 9.4 : 10.4;
      if (form === "kugel") { c.fillStyle = farbe; c.beginPath(); c.moveTo(-W2 + x, -2.4); c.quadraticCurveTo(-W2 - 0.6 + x, -12.4, x, -12.6); c.quadraticCurveTo(W2 + 0.6 + x, -12.4, W2 + x, -2.4); c.closePath(); c.fill(); oval(c, x - 3.4, -10.2, 3.6, 1, "rgba(255,255,255,.45)", -0.16); }
      else { eck(c, [[-W2 + x, -2.2 + y], [-W2 + 0.3 + x, -6 + y], [-8.4 + x, -8.6 + y], [8.4 + x, -8.6 + y], [W2 - 0.3 + x, -6 + y], [W2 + x, -2.2 + y]], farbe); kiste(c, -8.2 + x, -8.4 + y, 16.4, 1, 0.5, "rgba(255,255,255,.5)"); }
      kiste(c, -W2 + 0.4 + x, -4 + y, 2 * W2 - 0.8, 2.2, 0.9, dunkel); kiste(c, -5.6 + x, -3 + y, 11.2, 2, 0.6, "#1f1d2b"); for (const a of [-1, 1]) { kreis(c, a * 3.6 + x, -2 + y, 1, "#8d8aa6"); kreis(c, a * 3.6 + x, -2 + y, 0.55, "#2b2940"); }
      kiste(c, -7.8 + x, -6.9 + y, 15.6, 1.5, 0.7, "#5c1020"); kiste(c, -7.6 + x, -6.7 + y, 15.2, 1.1, 0.5, form === "gleiter" ? "#7df9ff" : "#ff4557"); kiste(c, -2.4 + x, -5.2 + y, 4.8, 1.7, 0.3, "#ffffff");
      if (form === "flitzer") { kiste(c, -8.6 + x, -10 + y, 17.2, 1.2, 0.6, farbe); for (const a of [-1, 1]) kiste(c, a * 6.6 - 0.5 + x, -9.4 + y, 1, 1.6, 0.2, "#2b2940"); eck(c, [[-1.6 + x, -8.6 + y], [1.6 + x, -8.6 + y], [2 + x, -7 + y], [-2 + x, -7 + y]], "#ffffff"); }
      if (form === "keil") { kiste(c, -10.6 + x, -13.4 + y, 21.2, 1.7, 0.7, "#1f1d2b"); for (const a of [-1, 1]) { kiste(c, a * 10 - 0.7 + x, -14.4 + y, 1.4, 3.4, 0.4, farbe); kiste(c, a * 5.6 - 0.5 + x, -12.2 + y, 1, 4, 0.2, "#1f1d2b"); } for (const a of [-1, 1]) kiste(c, a * 2.6 - 0.9 + x, -8.6 + y, 1.8, 1.6, 0.2, "#ffffff"); }
      if (form === "stachel") for (const a of [-1, 1]) eck(c, [[a * 9.8 + x, -6.4 + y], [a * 6.4 + x, -8.4 + y], [a * 9.4 + x, -15 + y]], a > 0 ? "#e8559a" : "#ff8fc2");
      if (form === "panther") { for (const a of [-1, 1]) { eck(c, [[a * 6 + x, -13 + y], [a * 10 + x, -12.4 + y], [a * 9.4 + x, -18.4 + y]], "#2e2a48"); kiste(c, a * 8 - 2.4 + x, -10 + y, 4.8, 1.6, 0.8, "#8dff9a"); } kiste(c, -12 + x, -6.6 + y, 24, 1.3, 0.6, "#a58be8"); }
      if (form === "sternschnuppe") { eck(c, [[x, -21 + y], [1.6 + x, -16.8 + y], [6 + x, -16.4 + y], [2.6 + x, -13.8 + y], [3.8 + x, -9.6 + y], [x, -12 + y], [-3.8 + x, -9.6 + y], [-2.6 + x, -13.8 + y], [-6 + x, -16.4 + y], [-1.6 + x, -16.8 + y]], "#ffd23c"); for (const a of [-1, 1]) eck(c, [[a * 9 + x, -9 + y], [a * 13 + x, -10 + y], [a * 14.4 + x, -15.4 + y]], "#ffd23c"); }
      if (form === "feuer") for (const a of [-1, 1]) { eck(c, [[a * 7 + x, -8 + y], [a * 10.6 + x, -9 + y], [a * 12.6 + x, -15.6 + y], [a * 8.6 + x, -12 + y]], "#ffb020"); eck(c, [[a * 5 + x, -8.4 + y], [a * 7.4 + x, -8.6 + y], [a * 7.6 + x, -13 + y]], "#ff7a2b"); }
      if (form === "komet") { eck(c, [[-12.4 + x, -11.6 + y], [12.4 + x, -11.6 + y], [9.4 + x, -9.8 + y], [-9.4 + x, -9.8 + y]], "#aeb8ff"); for (const a of [-1, 1]) { kreis(c, a * 11.4 + x, -11 + y, 2.3, "#7df9ff"); kreis(c, a * 11.4 + x, -11 + y, 1.1, "#ffffff"); } }
      if (form === "gold") { eck(c, [[-10.8 + x, -14 + y], [10.8 + x, -14 + y], [9.6 + x, -12 + y], [-9.6 + x, -12 + y]], "#fff0a8"); for (const a of [-1, 1]) { kiste(c, a * 6 - 0.6 + x, -12.4 + y, 1.2, 4.2, 0.3, "#b57a0c"); oval(c, a * 7.4 + x, -7.6 + y, 1.6, 0.7, "#fff6cf"); } }
    }
    return { WELTEN, BILDER, deko, strasse, wagen, reise };
  };
})(typeof window !== "undefined" ? window : globalThis);
