// Turbo Kart: zehn weitere Straßenstrecken und 20 Level in vier Pokalen (Straßen-Welt, Level 21 bis 40). Nur Daten.
//
// Wie in kart-strassen.js, zusätzlich: wetter nebel oder sandsturm (man sieht weniger weit), schwerkraft (unter 1: weite Sprünge),
// verkehr.arten: eigene Fahrzeuge dieser Welt, boss: der Gegner im Duell, ziele bei der Flugshow: Sekunden in der Luft
(function (root) {
  "use strict";
  const D = root.LN_KART_DATEN || (typeof require === "function" ? (require("./kart-strassen.js"), root.LN_KART_DATEN) : null);
  const S = (o) => Object.assign({ strasse: true, halb: 58, tempoMax: 1.3, rund: 24, turbo: [], kisten: [], rampen: [], zonen: [], hindernisse: [], tunnel: [], bruecke: [], kuppen: [], verkehr: { n: 9 } }, o);
  Object.assign(D.STRECKEN, {
    tulpen: S({
      name: "Tulpenfelder", icon: "🌷", welt: 2500, tempo: 0.96, farben: ["#7cc8f5", "#ff6f91"],
      punkte: [[8, 70], [8, 42], [20, 28], [34, 38], [46, 30], [45, 12], [62, 7], [76, 18], [72, 38], [86, 46], [93, 62], [84, 80], [68, 74], [54, 60], [41, 72], [42, 90], [20, 92]],
      hoehen: [[0, 0], [0.12, 40], [0.25, 5], [0.38, 60], [0.5, 10], [0.62, 70], [0.75, 15], [0.88, 50]], kuppen: [0.08, 0.5],
      bruecke: [[0.3, 0.36], [0.68, 0.74]], blitzer: [0.06, 0.32, 0.58, 0.9], hindernisse: [{ typ: "quer", art: "huhn", bei: 0.2, takt: 6, n: 2, abstand: 0.12 }, { typ: "quer", art: "huhn", bei: 0.8, takt: 6, phase: 0.4 }],
      turbo: [{ bei: 0.33, seite: 0 }, { bei: 0.93, seite: 1 }], kisten: [0.12, 0.4, 0.6, 0.84], tor: [0.96, 0.46], verkehr: { n: 8, gegen: true, arten: ["traktor"] },
    }),
    altstadt: S({
      name: "Altstadt", icon: "🏘️", welt: 2500, halb: 54, tempoMax: 1.24, farben: ["#ffd9a0", "#c8553d"],
      punkte: [[9, 86], [9, 64], [26, 60], [30, 42], [14, 34], [12, 14], [32, 8], [48, 20], [50, 42], [68, 46], [73, 23], [83, 10], [93, 20], [93, 42], [89, 66], [70, 68], [62, 86], [40, 82], [25, 93]],
      hoehen: [[0, 0], [0.12, 60], [0.24, 20], [0.36, 110], [0.5, 50], [0.62, 120], [0.75, 30], [0.88, 70]], kuppen: [0.3, 0.66],
      tunnel: [[0.44, 0.475]], bruecke: [[0.83, 0.88]], blitzer: [0.05, 0.34, 0.6, 0.86], hindernisse: [{ typ: "laengs", art: "fass", von: 0.5, bis: 0.6, tempo: 60, n: 2 }],
      turbo: [{ bei: 0.03, seite: 0 }, { bei: 0.7, seite: -1 }], kisten: [0.14, 0.38, 0.64, 0.8], tor: [0.95, 0.28], verkehr: { n: 8 },
    }),
    flughafen: S({
      name: "Flughafen", icon: "🛫", welt: 2700, halb: 72, tempoMax: 1.42, nacht: 0.16, farben: ["#3d3f7d", "#ff9f6b"],
      punkte: [[6, 32], [11, 11], [30, 7], [74, 8], [92, 15], [92, 35], [76, 41], [42, 38], [29, 49], [41, 60], [76, 59], [93, 68], [90, 88], [70, 93], [25, 92], [8, 83], [6, 58]],
      hoehen: [[0, 0], [0.14, 40], [0.28, 0], [0.42, 60], [0.55, 5], [0.68, 50], [0.82, 0], [0.92, 30]], kuppen: [0.2, 0.46, 0.76],
      rampen: [{ bei: 0.13, seite: 0, breit: 0.5 }, { bei: 0.6, seite: 0, breit: 0.5 }, { bei: 0.83, seite: 0, breit: 0.5 }], tunnel: [[0.33, 0.37]], blitzer: [0.09, 0.3, 0.57, 0.9],
      hindernisse: [{ typ: "quer", art: "gepaeck", bei: 0.4, takt: 9 }], turbo: [{ bei: 0.1, seite: 0 }, { bei: 0.56, seite: 0 }, { bei: 0.8, seite: 0 }], kisten: [0.05, 0.24, 0.5, 0.72], tor: [0.97, 0.3], verkehr: { n: 8, arten: ["gepaeckauto"] },
    }),
    safari: S({
      name: "Savanne", icon: "🦒", welt: 2500, farben: ["#ffc861", "#a8702f"],
      punkte: [[11, 58], [7, 34], [18, 13], [38, 8], [48, 24], [62, 31], [76, 13], [92, 20], [90, 42], [73, 50], [79, 68], [92, 82], [75, 93], [57, 84], [47, 66], [32, 70], [27, 89], [10, 82]],
      hoehen: [[0, 10], [0.1, 80], [0.21, 15], [0.33, 120], [0.45, 30], [0.57, 100], [0.7, 20], [0.82, 90], [0.92, 30]], kuppen: [0.15, 0.62],
      bruecke: [[0.38, 0.42]], blitzer: [0.08, 0.35, 0.6, 0.88], zonen: [{ typ: "sand", von: 0.5, bis: 0.535, seite: 1 }],
      hindernisse: [{ typ: "quer", art: "zebra", bei: 0.25, takt: 8, n: 2, abstand: 0.1 }, { typ: "quer", art: "zebra", bei: 0.74, takt: 8, phase: 0.5 }],
      turbo: [{ bei: 0.05, seite: 0 }, { bei: 0.66, seite: 1 }], kisten: [0.12, 0.3, 0.55, 0.8], tor: [0.96, 0.46], verkehr: { n: 6, gegen: true, arten: ["jeep"] },
    }),
    herbst: S({
      name: "Herbstwald", icon: "🍁", welt: 2600, farben: ["#ffb35c", "#a8432a"],
      punkte: [[50, 92], [30, 93], [11, 86], [18, 69], [8, 52], [16, 34], [9, 15], [27, 7], [38, 21], [32, 43], [45, 55], [58, 44], [54, 23], [66, 7], [85, 9], [93, 27], [80, 42], [82, 61], [93, 75], [81, 91], [66, 82]],
      hoehen: [[0, 0], [0.09, 70], [0.18, 10], [0.29, 130], [0.4, 40], [0.5, 160], [0.61, 60], [0.72, 140], [0.84, 20], [0.93, 60]], kuppen: [0.23, 0.55, 0.79],
      tunnel: [[0.35, 0.39], [0.86, 0.9]], bruecke: [[0.64, 0.69]], blitzer: [0.05, 0.32, 0.57, 0.83], hindernisse: [{ typ: "quer", art: "igel", bei: 0.14, takt: 9 }, { typ: "quer", art: "igel", bei: 0.46, takt: 9, phase: 0.3 }],
      turbo: [{ bei: 0.03, seite: 0 }, { bei: 0.67, seite: 0 }], kisten: [0.11, 0.27, 0.52, 0.77], tor: [0.95, 0.43], verkehr: { n: 8, gegen: true },
    }),
    duenen: S({
      name: "Dünenmeer", icon: "🐪", welt: 2600, wetter: "sandsturm", farben: ["#ffd27a", "#c9803a"],
      punkte: [[14, 90], [7, 68], [16, 49], [8, 28], [22, 9], [43, 15], [58, 7], [79, 9], [93, 23], [85, 41], [65, 38], [51, 49], [62, 63], [82, 60], [93, 76], [77, 93], [55, 84], [35, 92]],
      hoehen: [[0, 0], [0.08, 90], [0.16, 10], [0.25, 110], [0.34, 20], [0.43, 130], [0.52, 20], [0.61, 110], [0.7, 10], [0.79, 120], [0.89, 20]], kuppen: [0.08, 0.25, 0.43, 0.61, 0.79],
      rampen: [{ bei: 0.95, seite: 0, breit: 0.6 }], blitzer: [0.05, 0.3, 0.58, 0.86], zonen: [{ typ: "sand", von: 0.36, bis: 0.39, seite: -1 }, { typ: "sand", von: 0.66, bis: 0.69, seite: 1 }],
      hindernisse: [{ typ: "quer", art: "steppe", bei: 0.48, takt: 5 }, { typ: "quer", art: "steppe", bei: 0.86, takt: 5, phase: 0.5 }],
      turbo: [{ bei: 0.21, seite: 0 }, { bei: 0.57, seite: 0 }], kisten: [0.12, 0.33, 0.54, 0.74], tor: [0.9, 0.31], verkehr: { n: 6, arten: ["jeep"] },
    }),
    nebel: S({
      name: "Nebelberge", icon: "🎋", welt: 2700, wetter: "nebel", farben: ["#cfe3dc", "#4d8a78"],
      punkte: [[8, 60], [8, 28], [21, 9], [36, 17], [32, 39], [43, 53], [57, 45], [52, 23], [66, 7], [86, 11], [93, 33], [77, 45], [75, 62], [92, 74], [83, 92], [60, 89], [46, 75], [31, 76], [22, 91], [10, 88], [7, 74]],
      hoehen: [[0, 0], [0.12, 130], [0.24, 40], [0.36, 230], [0.48, 120], [0.6, 300], [0.73, 150], [0.86, 30]], kuppen: [0.18, 0.67],
      tunnel: [[0.29, 0.33]], bruecke: [[0.42, 0.49], [0.78, 0.83]], blitzer: [0.07, 0.36, 0.58, 0.9], hindernisse: [{ typ: "quer", art: "ziege", bei: 0.23, takt: 8 }, { typ: "quer", art: "ziege", bei: 0.7, takt: 8, phase: 0.5 }],
      turbo: [{ bei: 0.04, seite: 0 }, { bei: 0.81, seite: 0 }], kisten: [0.1, 0.35, 0.55, 0.88], tor: [0.95, 0.4], verkehr: { n: 7, gegen: true },
    }),
    lava: S({
      name: "Lavastraße", icon: "🌋", welt: 2600, nacht: 0.26, farben: ["#3a1230", "#ff6a2b"],
      punkte: [[50, 90], [26, 93], [8, 80], [17, 60], [7, 41], [19, 20], [40, 7], [55, 19], [44, 37], [54, 54], [73, 47], [69, 25], [83, 8], [94, 27], [87, 51], [93, 72], [78, 90], [64, 77]],
      hoehen: [[0, 0], [0.11, 100], [0.22, 20], [0.34, 170], [0.46, 60], [0.58, 200], [0.7, 80], [0.82, 150], [0.92, 20]], kuppen: [0.21, 0.65],
      rampen: [{ bei: 0.14, seite: 0, breit: 0.62 }], tunnel: [[0.4, 0.445]], bruecke: [[0.52, 0.58], [0.83, 0.88]], blitzer: [0.07, 0.36, 0.55, 0.86],
      hindernisse: [{ typ: "laengs", art: "brocken", von: 0.24, bis: 0.34, tempo: 65, n: 2 }, { typ: "laengs", art: "brocken", von: 0.68, bis: 0.78, tempo: 65, n: 2 }],
      turbo: [{ bei: 0.11, seite: 0 }, { bei: 0.55, seite: 0 }], kisten: [0.1, 0.37, 0.6, 0.8], tor: [0.93, 0.48], verkehr: { n: 7 },
    }),
    tiefsee: S({
      name: "Tiefsee-Tunnel", icon: "🐋", welt: 2600, nacht: 0.14, farben: ["#0b3f73", "#2fc7c9"],
      punkte: [[7, 52], [11, 23], [31, 8], [52, 15], [71, 7], [90, 17], [92, 41], [75, 48], [57, 37], [40, 45], [45, 63], [65, 65], [86, 61], [93, 80], [75, 93], [53, 84], [31, 93], [12, 81]],
      hoehen: [[0, 60], [0.12, 0], [0.24, 100], [0.37, 20], [0.5, 140], [0.63, 40], [0.76, 120], [0.89, 10]], kuppen: [0.31, 0.7],
      tunnel: [[0.06, 0.2], [0.42, 0.56], [0.78, 0.88]], blitzer: [0.1, 0.36, 0.6, 0.84], hindernisse: [{ typ: "quer", art: "qualle", bei: 0.27, takt: 7 }, { typ: "quer", art: "qualle", bei: 0.65, takt: 7, phase: 0.5 }],
      turbo: [{ bei: 0.13, seite: 0 }, { bei: 0.82, seite: 0 }], kisten: [0.08, 0.34, 0.58, 0.73], tor: [0.95, 0.23], verkehr: { n: 9, arten: ["tauchkugel"] },
    }),
    orbit: S({
      name: "Sternenstraße", icon: "🛰️", welt: 2700, tempoMax: 1.42, schwerkraft: 0.66, farben: ["#0b0f33", "#7d5cff"],
      punkte: [[50, 93], [22, 92], [7, 77], [15, 57], [31, 50], [27, 33], [9, 24], [20, 7], [43, 8], [56, 21], [48, 38], [56, 54], [73, 51], [73, 32], [70, 13], [86, 7], [94, 25], [89, 49], [94, 73], [79, 90]],
      hoehen: [[0, 0], [0.13, 110], [0.26, 20], [0.39, 160], [0.52, 50], [0.65, 210], [0.78, 90], [0.9, 10]], kuppen: [0.2, 0.71],
      rampen: [{ bei: 0.775, seite: 0, breit: 0.55 }], tunnel: [[0.45, 0.5]], blitzer: [0.12, 0.36, 0.6, 0.88], hindernisse: [{ typ: "quer", art: "asteroid", bei: 0.33, takt: 7 }, { typ: "quer", art: "asteroid", bei: 0.83, takt: 7, phase: 0.5 }],
      turbo: [{ bei: 0.74, seite: 0 }, { bei: 0.57, seite: 0 }, { bei: 0.24, seite: 0 }], kisten: [0.1, 0.38, 0.55, 0.88], tor: [0.93, 0.29], verkehr: { n: 9, arten: ["raumgleiter", "raumgleiter", "raumfaehre"] },
    }),
  });

  Object.assign(D.ART, {
    etappe: { name: "Etappenjagd", icon: "🚩", runden: 2 }, duell: { name: "Duell", icon: "⚔️", runden: 2 }, flug: { name: "Flugshow", icon: "🦅", runden: 2 },
  });
  D.POKALE.push({ name: "Reise-Pokal", icon: "🧭" }, { name: "Safari-Pokal", icon: "🦁" }, { name: "Elemente-Pokal", icon: "🔥" }, { name: "Sternen-Pokal", icon: "🚀" });
  const neu = [
    { id: "m1", strecke: "tulpen", art: "rennen", name: "Zwischen Tulpen und Mühlen", text: "Bunte Felder, kleine Deiche und Hühner auf der Straße. Traktoren sind langsam, überhole sie!" },
    { id: "m2", strecke: "altstadt", art: "rennen", name: "Durch die alte Stadt", text: "Enge Kurven zwischen bunten Häusern. Achtung, rollende Fässer!" },
    { id: "m3", strecke: "tulpen", spiegel: true, art: "etappe", name: "Von Mühle zu Mühle", text: "Jedes Etappentor schenkt dir neue Zeit. Komm an, bevor die Uhr leer ist!" },
    { id: "m4", strecke: "flughafen", art: "rennen", name: "Startbahn frei", text: "Breit, gerade, superschnell. Über die Rampen hebst du fast selbst ab." },
    { id: "m5", strecke: "altstadt", spiegel: true, art: "duell", finale: true, boss: { name: "Kater Karacho", tier: "katze", farbe: "#2f2b45", wagen: "keil" }, name: "Duell mit Kater Karacho", text: "Nur du und er. Der Kater kennt jede Gasse und zündet gern sein Nitro!" },
    { id: "n1", strecke: "safari", art: "rennen", name: "Vorsicht, Zebras!", text: "Hügel, Staub und Zebras, die über die Straße laufen." },
    { id: "n2", strecke: "herbst", art: "rennen", name: "Goldener Wald", text: "Rauf und runter durch bunte Blätter, mit Holzbrücken und Igeln." },
    { id: "n3", strecke: "safari", spiegel: true, art: "fangen", name: "Frechdachs auf Safari", text: "Er ist wieder da! Erwische ihn dreimal, bevor er entwischt." },
    { id: "n4", strecke: "flughafen", spiegel: true, art: "flug", ziele: [5, 7.5, 10], name: "Flugshow", text: "Hier zählt nur die Zeit in der Luft. Nimm jede Rampe und jede Kuppe mit Schwung!" },
    { id: "n5", strecke: "herbst", spiegel: true, art: "ko", finale: true, name: "Finale im Blätterwirbel", text: "Jede Runde fliegt einer raus. Hol dir den Safari-Pokal!" },
    { id: "o1", strecke: "duenen", art: "rennen", name: "Im Sandsturm", text: "Fünf hohe Dünen und kaum Sicht. Die Pfeile zeigen dir die Kurven." },
    { id: "o2", strecke: "nebel", art: "rennen", name: "Lichter im Nebel", text: "Achte auf die Lichter der Autos. Hinter der Brücke geht es steil hinauf." },
    { id: "o3", strecke: "duenen", spiegel: true, art: "flug", ziele: [5.5, 8, 10.5], name: "Dünenspringer", text: "Von Düne zu Düne! Mit Nitro fliegst du am weitesten." },
    { id: "o4", strecke: "lava", art: "rennen", name: "Glühende Kurven", text: "Glühende Lava links und rechts. Weiche den rollenden Brocken aus!" },
    { id: "o5", strecke: "nebel", spiegel: true, art: "duell", finale: true, boss: { name: "Nebelfuchs", tier: "fuchs", farbe: "#7fa8a0", wagen: "stachel" }, name: "Duell mit dem Nebelfuchs", text: "Er taucht auf und verschwindet wieder. Bleib dran!" },
    { id: "p1", strecke: "tiefsee", art: "rennen", name: "Unter dem Meer", text: "Durch Tunnel aus Glas, vorbei an Walen und Korallen." },
    { id: "p2", strecke: "lava", spiegel: true, art: "etappe", name: "Der Vulkan wacht auf", text: "Die Uhr läuft! Etappentor für Etappentor weg vom Vulkan." },
    { id: "p3", strecke: "tiefsee", spiegel: true, art: "slalom", name: "Slalom mit Quallen", text: "Triff so viele Fahnentore wie möglich, auch im Glastunnel." },
    { id: "p4", strecke: "orbit", art: "rennen", name: "Straße zu den Sternen", text: "Hoch über der Erde bist du leichter. Jeder Sprung wird riesig!" },
    { id: "p5", strecke: "orbit", spiegel: true, art: "ko", finale: true, name: "Das große Sternenfinale", text: "Drei Runden im Weltall, jede wirft einen raus. Wer gewinnt den Sternen-Pokal?" },
  ];
  neu.forEach((l, i) => { l.nr = D.LEVEL.length; l.pokal = 12 + Math.floor(i / 5); if (l.art === "rennen") l.runden = 2; D.LEVEL.push(l); });
  D.WAGEN.push(
    { id: "feuer", name: "Feuervogel", ab: 155, tempo: 1.043, lenk: 1.04, nitro: 1.4, text: "Brennt für Nitro" },
    { id: "komet", name: "Komet", ab: 195, tempo: 1.05, lenk: 1.1, nitro: 1.35, text: "Von einem anderen Stern" },
  );
})(typeof window !== "undefined" ? window : globalThis);
