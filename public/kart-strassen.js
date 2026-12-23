// Turbo Kart: zehn Straßenrennen mit Bergen und Tälern, dazu 20 Level in vier Pokalen und die Garage. Nur Daten.
//
// Wie in kart-strecken.js, zusätzlich: hoehen: [Anteil, Höhe] der Straße, kuppen: kurze Buckel zum Abheben,
// tunnel und bruecke: [von, bis], verkehr: n Autos, gegen: auch Gegenverkehr, blitzer: Tempo-Messstellen, wetter: regen oder schnee
(function (root) {
  "use strict";
  const D = root.LN_KART_DATEN || (typeof require === "function" ? require("./kart-strecken.js") : null);
  const S = (o) => Object.assign({ strasse: true, halb: 58, tempoMax: 1.28, rund: 24, turbo: [], kisten: [], rampen: [], zonen: [], hindernisse: [], tunnel: [], bruecke: [], kuppen: [], verkehr: { n: 10 } }, o);
  Object.assign(D.STRECKEN, {
    skyline: S({
      name: "Skyline bei Nacht", icon: "🌆", welt: 2500, nacht: 0.3, farben: ["#241c5c", "#ff5fa2"],
      punkte: [[10, 60], [10, 22], [22, 10], [44, 12], [53, 26], [66, 32], [80, 20], [92, 31], [91, 60], [78, 72], [62, 64], [48, 70], [45, 86], [30, 92], [14, 84]],
      hoehen: [[0, 0], [0.12, 30], [0.24, 90], [0.36, 20], [0.5, 70], [0.62, 10], [0.76, 60], [0.9, 0]], kuppen: [0.57],
      tunnel: [[0.255, 0.325]], bruecke: [[0.84, 0.92]], blitzer: [0.1, 0.43, 0.62, 0.9],
      turbo: [{ bei: 0.05, seite: 1 }, { bei: 0.6, seite: 0 }], kisten: [0.16, 0.4, 0.66, 0.86], tor: [0.95, 0.47], verkehr: { n: 11 },
    }),
    kueste: S({
      name: "Küstenstraße", icon: "🌅", welt: 2500, farben: ["#ff9a6b", "#2f8fb8"],
      punkte: [[12, 80], [8, 56], [16, 35], [11, 17], [27, 8], [44, 16], [61, 10], [80, 12], [92, 28], [86, 46], [92, 64], [84, 84], [64, 90], [51, 78], [35, 89]],
      hoehen: [[0, 20], [0.14, 110], [0.28, 40], [0.42, 130], [0.55, 60], [0.7, 150], [0.84, 30], [0.93, 60]], kuppen: [0.36],
      tunnel: [[0.62, 0.67]], bruecke: [[0.32, 0.41]], blitzer: [0.08, 0.38, 0.58, 0.8],
      turbo: [{ bei: 0.37, seite: 0 }, { bei: 0.92, seite: -1 }], kisten: [0.12, 0.3, 0.5, 0.76], tor: [0.96, 0.44], verkehr: { n: 10, gegen: true },
    }),
    weinberg: S({
      name: "Weinberg-Rallye", icon: "🍇", welt: 2500, farben: ["#ffd98a", "#7f9f45"],
      punkte: [[50, 92], [25, 90], [10, 75], [20, 58], [12, 40], [24, 22], [41, 28], [54, 13], [74, 10], [90, 24], [81, 42], [64, 45], [61, 58], [77, 63], [92, 76], [76, 92]],
      hoehen: [[0, 0], [0.09, 80], [0.17, 10], [0.27, 120], [0.36, 40], [0.47, 150], [0.58, 50], [0.68, 130], [0.79, 30], [0.9, 90]], kuppen: [0.03, 0.5, 0.95],
      blitzer: [0.06, 0.3, 0.52, 0.96], turbo: [{ bei: 0.02, seite: 0 }, { bei: 0.5, seite: 1 }], kisten: [0.13, 0.36, 0.57, 0.83], tor: [0.9, 0.3], verkehr: { n: 8, gegen: true },
    }),
    pass: S({
      name: "Alpenpass", icon: "🏔️", welt: 2700, farben: ["#8fc7f2", "#4c8a5a"],
      punkte: [[8, 88], [7, 60], [9, 30], [18, 12], [30, 14], [33, 36], [30, 60], [38, 77], [50, 71], [51, 44], [50, 18], [61, 8], [72, 18], [70, 42], [72, 62], [86, 66], [93, 80], [80, 92], [50, 93], [26, 93]],
      hoehen: [[0, 0], [0.12, 90], [0.24, 230], [0.36, 330], [0.46, 420], [0.56, 330], [0.66, 210], [0.76, 90], [0.87, 20]], kuppen: [0.51],
      tunnel: [[0.12, 0.17], [0.6, 0.655]], bruecke: [[0.285, 0.33]], blitzer: [0.07, 0.44, 0.63, 0.92],
      turbo: [{ bei: 0.05, seite: 0 }, { bei: 0.9, seite: 0 }], kisten: [0.1, 0.32, 0.55, 0.8], tor: [0.96, 0.4], verkehr: { n: 8, gegen: true },
    }),
    canyon: S({
      name: "Roter Canyon", icon: "🏜️", welt: 2500, farben: ["#ffb45c", "#b4502f"],
      punkte: [[12, 50], [16, 21], [36, 8], [59, 14], [71, 29], [87, 25], [93, 44], [81, 58], [92, 76], [76, 92], [56, 81], [36, 92], [16, 83]],
      hoehen: [[0, 40], [0.13, 0], [0.25, 110], [0.38, 30], [0.5, 140], [0.63, 40], [0.76, 120], [0.9, 10]], kuppen: [0.2, 0.44, 0.94],
      rampen: [{ bei: 0.83, seite: 0, breit: 0.6 }], tunnel: [[0.54, 0.58]], blitzer: [0.04, 0.27, 0.6, 0.9],
      turbo: [{ bei: 0.24, seite: 0 }, { bei: 0.7, seite: -1 }], kisten: [0.1, 0.34, 0.56, 0.78], tor: [0.98, 0.38], verkehr: { n: 8 },
    }),
    autobahn: S({
      name: "Regen-Autobahn", icon: "🌧️", welt: 2500, halb: 66, nacht: 0.34, wetter: "regen", tempoMax: 1.36, farben: ["#33415f", "#7fa8c9"],
      punkte: [[6, 50], [10, 17], [30, 7], [70, 9], [91, 18], [94, 50], [90, 83], [70, 93], [50, 84], [30, 93], [9, 83]],
      hoehen: [[0, 0], [0.15, 50], [0.3, 0], [0.42, 80], [0.55, 10], [0.7, 60], [0.85, 0]], kuppen: [0.36],
      tunnel: [[0.4, 0.46]], bruecke: [[0.17, 0.29]], blitzer: [0.05, 0.25, 0.5, 0.95],
      turbo: [{ bei: 0.22, seite: 1 }, { bei: 0.52, seite: -1 }], kisten: [0.1, 0.33, 0.6, 0.85], tor: [0.96, 0.3], verkehr: { n: 19 },
    }),
    regenwald: S({
      name: "Regenwald-Straße", icon: "🦜", welt: 2500, wetter: "regen", farben: ["#a5dcb8", "#236b4a"],
      punkte: [[18, 90], [8, 71], [19, 52], [9, 34], [18, 13], [37, 11], [45, 30], [59, 37], [67, 17], [85, 10], [93, 30], [83, 48], [91, 68], [78, 87], [60, 77], [43, 90]],
      hoehen: [[0, 0], [0.12, 70], [0.23, 20], [0.36, 110], [0.5, 40], [0.62, 130], [0.75, 50], [0.88, 90]], kuppen: [0.56],
      bruecke: [[0.27, 0.32], [0.86, 0.92]], blitzer: [0.1, 0.3, 0.58, 0.9],
      turbo: [{ bei: 0.3, seite: 0 }, { bei: 0.89, seite: 0 }], kisten: [0.08, 0.35, 0.54, 0.8], tor: [0.97, 0.4], verkehr: { n: 7, gegen: true },
      hindernisse: [{ typ: "quer", art: "frosch", bei: 0.2, takt: 5 }, { typ: "quer", art: "frosch", bei: 0.67, takt: 5, phase: 0.5 }],
    }),
    fjord: S({
      name: "Eisfjord", icon: "🧊", welt: 2600, wetter: "schnee", nacht: 0.22, farben: ["#17355c", "#a9d8f0"],
      punkte: [[14, 86], [8, 63], [23, 50], [11, 33], [21, 12], [41, 12], [50, 34], [41, 54], [54, 67], [70, 54], [67, 31], [80, 10], [93, 26], [90, 56], [93, 80], [74, 92], [44, 88]],
      hoehen: [[0, 10], [0.13, 90], [0.26, 20], [0.4, 140], [0.52, 50], [0.64, 160], [0.78, 60], [0.9, 10]], kuppen: [0.7],
      tunnel: [[0.45, 0.49]], bruecke: [[0.15, 0.2], [0.8, 0.87]], blitzer: [0.06, 0.28, 0.72, 0.95],
      zonen: [{ typ: "eis", von: 0.3, bis: 0.36 }, { typ: "eis", von: 0.74, bis: 0.79 }],
      turbo: [{ bei: 0.83, seite: 0 }, { bei: 0.26, seite: 0 }], kisten: [0.1, 0.38, 0.57, 0.9], tor: [0.96, 0.24], verkehr: { n: 7, gegen: true },
    }),
    neon: S({
      name: "Neonbucht", icon: "🌃", welt: 2600, nacht: 0.36, kreuzung: true, tempoMax: 1.36, farben: ["#3b0f6b", "#19d3c5"],
      punkte: [[22, 88], [8, 74], [14, 55], [36, 50], [64, 50], [85, 45], [93, 26], [80, 9], [60, 10], [50, 29], [50, 60], [57, 79], [74, 73], [92, 78], [87, 93], [55, 94]],
      hoehen: [[0, 0], [0.1, 40], [0.2, 130], [0.32, 40], [0.45, 100], [0.57, 0], [0.7, 70], [0.84, 20]], kuppen: [0.27],
      rampen: [{ bei: 0.92, seite: 0, breit: 0.55 }], tunnel: [[0.55, 0.61]], bruecke: [[0.16, 0.25]], blitzer: [0.23, 0.42, 0.64, 0.88],
      turbo: [{ bei: 0.19, seite: 0 }, { bei: 0.6, seite: 0 }], kisten: [0.08, 0.35, 0.53, 0.76], tor: [0.98, 0.3], verkehr: { n: 13 },
    }),
    himmel: S({
      name: "Himmelsbrücke", icon: "🌉", welt: 2600, farben: ["#ff9fc0", "#7a6cf0"],
      punkte: [[10, 84], [7, 51], [14, 19], [35, 8], [50, 21], [45, 42], [58, 54], [73, 43], [71, 21], [85, 10], [94, 33], [92, 66], [80, 88], [60, 79], [40, 92]],
      hoehen: [[0, 60], [0.12, 190], [0.24, 80], [0.37, 240], [0.5, 120], [0.62, 280], [0.76, 150], [0.9, 40]], kuppen: [0.18, 0.69],
      tunnel: [[0.45, 0.49]], bruecke: [[0.03, 0.2], [0.63, 0.8]], blitzer: [0.09, 0.3, 0.68, 0.93],
      turbo: [{ bei: 0.07, seite: 0 }, { bei: 0.72, seite: 0 }], kisten: [0.13, 0.33, 0.55, 0.84], tor: [0.97, 0.27], verkehr: { n: 11, gegen: true },
    }),
  });

  Object.assign(D.ART, {
    blitzer: { name: "Blitzer-Jagd", icon: "📸", runden: 2 }, ko: { name: "K.-o.-Rennen", icon: "🥊", runden: 3 },
    sturm: { name: "Sturmflucht", icon: "🌪️", runden: 2 }, ueberholen: { name: "Überholkönig", icon: "🚗", runden: 2 },
  });
  D.POKALE.push({ name: "Lichter-Pokal", icon: "🌆" }, { name: "Gipfel-Pokal", icon: "🏔️" }, { name: "Wetter-Pokal", icon: "⛈️" }, { name: "Legenden-Pokal", icon: "👑" });
  const neu = [
    { id: "i1", strecke: "skyline", art: "rennen", name: "Willkommen in der Nacht", text: "Echte Straßen, echter Verkehr! Knapp vorbeifahren und driften füllt dein Nitro. Zünde es mit dem Item-Knopf." },
    { id: "i2", strecke: "kueste", art: "rennen", name: "Der Sonne hinterher", text: "Auf und ab am Meer entlang. Links kommt dir Verkehr entgegen!" },
    { id: "i3", strecke: "skyline", spiegel: true, art: "blitzer", name: "Lächeln, bitte!", text: "Hier darfst du es: Rase so schnell wie möglich an den Blitzern vorbei. Spar dein Nitro dafür auf!" },
    { id: "i4", strecke: "weinberg", art: "rennen", name: "Achterbahn im Weinberg", text: "Ein Hügel nach dem anderen. Mit Schwung hebst du auf den Kuppen ab." },
    { id: "i5", strecke: "kueste", spiegel: true, art: "ko", finale: true, name: "Finale an der Küste", text: "Wer in einer Runde Letzter ist, scheidet aus. Bleib bis zum Schluss drin!" },
    { id: "j1", strecke: "pass", art: "rennen", name: "Über den Gipfel", text: "420 Meter hoch und wieder hinunter. Bergauf wirst du langsamer, bergab richtig schnell." },
    { id: "j2", strecke: "canyon", art: "rennen", name: "Sprung über die Schlucht", text: "Kuppen, Kurven und eine große Rampe." },
    { id: "j3", strecke: "weinberg", spiegel: true, art: "sturm", name: "Vor dem Gewitter", text: "Hinter dir zieht ein Sturm auf. Lass dich nicht einholen!" },
    { id: "j4", strecke: "canyon", spiegel: true, art: "blitzer", name: "Rekordjagd im Canyon", text: "Vier Blitzer pro Runde. Bergab ist dein Freund." },
    { id: "j5", strecke: "pass", spiegel: true, art: "rennen", finale: true, name: "Finale am Gipfel", text: "Spiegelverkehrt über den Pass. Hol dir den Gipfel-Pokal!" },
    { id: "k1", strecke: "autobahn", art: "rennen", name: "Nasse Fahrbahn", text: "Vier Spuren, viel Verkehr und Regen. Im Windschatten wirst du schneller." },
    { id: "k2", strecke: "regenwald", art: "rennen", name: "Straße durch den Regenwald", text: "Rutschig, grün und voller Frösche." },
    { id: "k3", strecke: "autobahn", spiegel: true, art: "ueberholen", ziele: [18, 28, 38], name: "Überholkönig", text: "Überhole so viele Autos wie möglich. Knapp vorbei zählt doppelt!" },
    { id: "k4", strecke: "fjord", art: "rennen", name: "Eis und Tunnel", text: "Schneefahrbahn hoch über dem Fjord. Lenke früh und sanft." },
    { id: "k5", strecke: "regenwald", spiegel: true, art: "ko", finale: true, name: "Finale im Regen", text: "K.-o.-Rennen auf nasser Straße. Hol dir den Wetter-Pokal!" },
    { id: "l1", strecke: "neon", art: "rennen", name: "Neonrausch", text: "Die schnellste Strecke von allen, mit Rampe und Tunnel." },
    { id: "l2", strecke: "himmel", art: "rennen", name: "Brücke in den Himmel", text: "Hoch über den Wolken, mit Gegenverkehr. Trau dich!" },
    { id: "l3", strecke: "fjord", spiegel: true, art: "zeit", name: "Allein im Eis", text: "Nur du, die Uhr und das Polarlicht." },
    { id: "l4", strecke: "neon", spiegel: true, art: "sturm", name: "Sturm über der Bucht", text: "Der Sturm ist schnell. Nitro sparen und im richtigen Moment zünden!" },
    { id: "l5", strecke: "himmel", spiegel: true, art: "ko", finale: true, name: "Das Legenden-Finale", text: "Drei Runden, jede wirft einen raus. Wer hier gewinnt, ist eine Legende." },
  ];
  neu.forEach((l, i) => { l.nr = D.LEVEL.length; l.pokal = 8 + Math.floor(i / 5); if (l.art === "rennen") l.runden = 2; D.LEVEL.push(l); });

  // Garage: ab wie vielen Sternen ein Fahrzeug offen ist und was es kann
  D.WAGEN = [
    { id: "kart", name: "Kart", ab: 0, tempo: 1, lenk: 1, nitro: 1, text: "Der Alleskönner" },
    { id: "flitzer", name: "Flitzer", ab: 5, tempo: 1.012, lenk: 0.96, nitro: 1.05, text: "Etwas schneller" },
    { id: "kugel", name: "Knutschkugel", ab: 15, tempo: 0.995, lenk: 1.13, nitro: 1, text: "Superwendig" },
    { id: "keil", name: "Donnerkeil", ab: 30, tempo: 1.03, lenk: 0.9, nitro: 0.95, text: "Schnell, aber stur" },
    { id: "gleiter", name: "Mondgleiter", ab: 55, tempo: 1.005, lenk: 1.02, nitro: 1.3, text: "Schwebt, viel Nitro" },
    { id: "stachel", name: "Rosa Rakete", ab: 85, tempo: 1.035, lenk: 0.98, nitro: 1.1, text: "Für Profis" },
    { id: "gold", name: "Goldpfeil", ab: 120, tempo: 1.04, lenk: 1.06, nitro: 1.25, text: "Der Beste von allen" },
  ];
})(typeof window !== "undefined" ? window : globalThis);
