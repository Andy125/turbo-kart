// Turbo Kart: noch einmal zehn Straßenstrecken und 20 Level in vier Pokalen (Straßen-Welt, Level 41 bis 60). Nur Daten.
//
// Wie in kart-reise.js, zusätzlich beim Level: rausch (Nitro füllt sich von selbst), lok (die Sturmfront ist eine Dampflok),
// stueck (Bilder der Sammelstücke). verkehr: null bedeutet freie Bahn ohne andere Autos.
(function (root) {
  "use strict";
  const D = root.LN_KART_DATEN || (typeof require === "function" ? (require("./kart-reise.js"), root.LN_KART_DATEN) : null);
  const S = (o) => Object.assign({ strasse: true, halb: 58, tempoMax: 1.3, rund: 24, turbo: [], kisten: [], rampen: [], zonen: [], hindernisse: [], tunnel: [], bruecke: [], kuppen: [], verkehr: { n: 9 } }, o);
  Object.assign(D.STRECKEN, {
    winterdorf: S({
      name: "Lichterdorf", icon: "🎄", welt: 2500, halb: 56, tempoMax: 1.26, nacht: 0.2, wetter: "schnee", farben: ["#27386f", "#ffd27a"],
      punkte: [[50, 8], [72, 8], [90, 16], [91, 36], [81, 51], [90, 67], [84, 88], [64, 92], [54, 76], [60, 58], [48, 44], [34, 54], [38, 74], [26, 92], [9, 84], [8, 62], [16, 44], [8, 26], [22, 10]],
      hoehen: [[0, 0], [0.11, 60], [0.22, 10], [0.34, 120], [0.47, 40], [0.6, 140], [0.73, 30], [0.87, 90]], kuppen: [0.28, 0.66],
      tunnel: [[0.41, 0.445]], bruecke: [[0.79, 0.84]], blitzer: [0.06, 0.32, 0.57, 0.88], hindernisse: [{ typ: "quer", art: "schneeball", bei: 0.17, takt: 7 }, { typ: "quer", art: "schneeball", bei: 0.7, takt: 7, phase: 0.5 }],
      turbo: [{ bei: 0.04, seite: 0 }, { bei: 0.53, seite: 0 }], kisten: [0.12, 0.36, 0.6, 0.82], tor: [0.95, 0.48], verkehr: { n: 7, arten: ["schlitten"] },
    }),
    insel: S({
      name: "Weiße Insel", icon: "🏝️", welt: 2500, tempo: 0.98, halb: 55, tempoMax: 1.27, farben: ["#4fb4f0", "#ffffff"],
      punkte: [[12, 90], [7, 70], [20, 56], [12, 38], [8, 16], [28, 8], [40, 22], [34, 42], [46, 56], [62, 48], [58, 28], [70, 10], [90, 12], [92, 34], [80, 52], [92, 70], [84, 90], [64, 90], [52, 76], [36, 84]],
      hoehen: [[0, 0], [0.09, 130], [0.19, 30], [0.3, 200], [0.42, 60], [0.53, 230], [0.66, 90], [0.78, 190], [0.9, 20]], kuppen: [0.24, 0.59],
      bruecke: [[0.62, 0.67]], blitzer: [0.06, 0.34, 0.6, 0.85], hindernisse: [{ typ: "quer", art: "ziege", bei: 0.38, takt: 8 }, { typ: "quer", art: "ziege", bei: 0.74, takt: 8, phase: 0.4 }],
      turbo: [{ bei: 0.04, seite: 0 }, { bei: 0.69, seite: 0 }], kisten: [0.13, 0.32, 0.55, 0.8], tor: [0.95, 0.46], verkehr: { n: 7, gegen: true, arten: ["motorroller"] },
    }),
    rennstrecke: S({
      name: "Rennpalast", icon: "🏟️", welt: 2700, tempo: 1.05, halb: 66, tempoMax: 1.46, farben: ["#58a8ec", "#e2344b"],
      punkte: [[12, 91], [8, 70], [9, 32], [18, 11], [42, 8], [53, 22], [45, 38], [30, 48], [36, 64], [54, 65], [66, 51], [65, 27], [76, 9], [92, 18], [92, 58], [88, 83], [72, 92], [40, 91]],
      hoehen: [[0, 0], [0.13, 30], [0.27, 0], [0.4, 90], [0.52, 20], [0.65, 110], [0.78, 0], [0.9, 20]], kuppen: [0.36, 0.6],
      tunnel: [[0.3, 0.33]], blitzer: [0.1, 0.35, 0.58, 0.83], turbo: [{ bei: 0.08, seite: -1 }, { bei: 0.08, seite: 1 }, { bei: 0.5, seite: 0 }, { bei: 0.8, seite: 0 }], kisten: [0.05, 0.25, 0.46, 0.68, 0.88], tor: [0.96, 0.41], verkehr: null,
    }),
    baustelle: S({
      name: "Großbaustelle", icon: "🏗️", welt: 2600, farben: ["#8fbfe0", "#f2a62a"],
      punkte: [[8, 50], [10, 21], [28, 8], [44, 18], [43, 38], [58, 46], [72, 34], [67, 13], [84, 7], [93, 26], [89, 46], [77, 60], [90, 74], [84, 92], [60, 84], [47, 66], [34, 64], [31, 80], [19, 92], [8, 79]],
      hoehen: [[0, 0], [0.12, 70], [0.24, 0], [0.36, 130], [0.48, 30], [0.6, 160], [0.72, 40], [0.86, 90]], kuppen: [0.19, 0.55],
      rampen: [{ bei: 0.1, seite: 0, breit: 0.55 }, { bei: 0.68, seite: 0, breit: 0.55 }], bruecke: [[0.33, 0.38]], blitzer: [0.06, 0.31, 0.57, 0.87], zonen: [{ typ: "sand", von: 0.25, bis: 0.28, seite: -1 }, { typ: "sand", von: 0.8, bis: 0.83, seite: 1 }],
      hindernisse: [{ typ: "laengs", art: "fass", von: 0.42, bis: 0.52, tempo: 60, n: 2 }, { typ: "quer", art: "walze", bei: 0.9, takt: 10 }],
      turbo: [{ bei: 0.06, seite: 0 }, { bei: 0.64, seite: 0 }], kisten: [0.15, 0.4, 0.61, 0.77], tor: [0.96, 0.3], verkehr: { n: 8, arten: ["kipper", "bagger"] },
    }),
    dino: S({
      name: "Urzeittal", icon: "🦕", welt: 2600, farben: ["#6fc7a0", "#c96a3a"],
      punkte: [[64, 93], [84, 92], [93, 76], [81, 60], [93, 44], [87, 26], [89, 10], [72, 8], [63, 25], [66, 45], [54, 60], [43, 44], [46, 22], [30, 8], [10, 14], [11, 36], [28, 48], [28, 65], [9, 73], [15, 92], [40, 91]],
      hoehen: [[0, 0], [0.1, 90], [0.21, 20], [0.33, 150], [0.45, 40], [0.57, 180], [0.69, 50], [0.8, 130], [0.91, 10]], kuppen: [0.16, 0.51, 0.74],
      tunnel: [[0.37, 0.41]], bruecke: [[0.63, 0.67]], blitzer: [0.05, 0.32, 0.58, 0.85], hindernisse: [{ typ: "quer", art: "babydino", bei: 0.24, takt: 8, n: 2, abstand: 0.1 }, { typ: "quer", art: "babydino", bei: 0.83, takt: 8, phase: 0.5 }],
      turbo: [{ bei: 0.03, seite: 0 }, { bei: 0.65, seite: 0 }], kisten: [0.12, 0.35, 0.55, 0.78], tor: [0.96, 0.46], verkehr: { n: 7, arten: ["schildkroete"] },
    }),
    achterbahn: S({
      name: "Achterbahn", icon: "🎢", welt: 2800, tempoMax: 1.4, farben: ["#6fc0ff", "#ff4f7b"],
      punkte: [[50, 92], [26, 93], [8, 82], [10, 60], [26, 50], [23, 32], [10, 21], [14, 8], [30, 6], [46, 11], [53, 30], [44, 47], [56, 62], [72, 54], [71, 32], [65, 14], [82, 7], [94, 22], [92, 46], [86, 66], [94, 83], [76, 93]],
      hoehen: [[0, 0], [0.08, 160], [0.17, 20], [0.26, 195], [0.35, 40], [0.44, 210], [0.54, 60], [0.63, 230], [0.73, 40], [0.83, 190], [0.93, 10]], kuppen: [0.08, 0.26, 0.44, 0.63, 0.83], schwerkraft: 0.72,
      blitzer: [0.15, 0.34, 0.53, 0.72], turbo: [{ bei: 0.05, seite: 0 }, { bei: 0.39, seite: 0 }, { bei: 0.79, seite: 0 }], kisten: [0.1, 0.29, 0.57, 0.88], tor: [0.95, 0.37], verkehr: { n: 6, arten: ["wagon"] },
    }),
    geister: S({
      name: "Mondscheinmoor", icon: "👻", welt: 2600, tempo: 0.97, nacht: 0.34, wetter: "nebel", farben: ["#1f1a4a", "#8f7bd0"],
      punkte: [[10, 46], [8, 21], [25, 9], [42, 20], [58, 8], [77, 9], [91, 23], [90, 47], [73, 50], [57, 38], [44, 48], [56, 64], [77, 68], [92, 77], [85, 93], [64, 89], [46, 82], [34, 72], [22, 80], [8, 68]],
      hoehen: [[0, 0], [0.13, 70], [0.26, 0], [0.39, 110], [0.52, 20], [0.65, 130], [0.78, 40], [0.9, 80]], kuppen: [0.33, 0.6],
      tunnel: [[0.22, 0.25]], bruecke: [[0.43, 0.49], [0.83, 0.87]], blitzer: [0.06, 0.3, 0.56, 0.9], hindernisse: [{ typ: "quer", art: "geist", bei: 0.18, takt: 6, n: 2, abstand: 0.25 }, { typ: "quer", art: "fledermaus", bei: 0.54, takt: 5 }, { typ: "quer", art: "geist", bei: 0.77, takt: 6 }],
      turbo: [{ bei: 0.04, seite: 0 }, { bei: 0.7, seite: 0 }], kisten: [0.11, 0.35, 0.58, 0.81], tor: [0.95, 0.4], verkehr: { n: 7, arten: ["kuerbiskutsche"] },
    }),
    robo: S({
      name: "Robo-Stadt", icon: "🤖", welt: 2700, tempo: 0.99, halb: 62, tempoMax: 1.4, farben: ["#bfe9ff", "#2fc7b2"],
      punkte: [[8, 30], [20, 10], [43, 8], [60, 20], [78, 8], [93, 22], [86, 41], [67, 45], [50, 37], [35, 49], [47, 66], [70, 65], [91, 70], [89, 90], [66, 92], [42, 86], [22, 93], [8, 77], [17, 54]],
      hoehen: [[0, 0], [0.12, 100], [0.24, 10], [0.36, 150], [0.48, 40], [0.6, 180], [0.73, 30], [0.87, 120]], kuppen: [0.18, 0.67],
      tunnel: [[0.1, 0.16], [0.52, 0.6]], bruecke: [[0.33, 0.38]], blitzer: [0.06, 0.31, 0.56, 0.84], hindernisse: [{ typ: "quer", art: "drohne", bei: 0.29, takt: 6 }, { typ: "quer", art: "drohne", bei: 0.8, takt: 6, phase: 0.5 }],
      turbo: [{ bei: 0.03, seite: 0 }, { bei: 0.43, seite: 0 }, { bei: 0.76, seite: 0 }], kisten: [0.08, 0.26, 0.5, 0.7], tor: [0.95, 0.46], verkehr: { n: 10, arten: ["robotaxi", "schwebebus"] },
    }),
    western: S({
      name: "Wilder Westen", icon: "🤠", welt: 2600, tempo: 0.96, farben: ["#ffb062", "#8f4a2a"],
      punkte: [[90, 88], [92, 62], [80, 46], [92, 28], [82, 9], [61, 12], [48, 26], [31, 14], [12, 10], [8, 31], [25, 42], [45, 46], [57, 60], [42, 70], [22, 62], [8, 75], [18, 92], [42, 90], [66, 85]],
      hoehen: [[0, 0], [0.11, 80], [0.22, 10], [0.33, 140], [0.45, 30], [0.58, 120], [0.7, 20], [0.83, 100], [0.93, 10]], kuppen: [0.17, 0.52],
      rampen: [{ bei: 0.4, seite: 0, breit: 0.6 }], tunnel: [[0.6, 0.64]], bruecke: [[0.29, 0.34]], blitzer: [0.07, 0.31, 0.57, 0.87], zonen: [{ typ: "sand", von: 0.74, bis: 0.77, seite: 1 }],
      hindernisse: [{ typ: "quer", art: "steppe", bei: 0.13, takt: 5 }, { typ: "quer", art: "steppe", bei: 0.55, takt: 5, phase: 0.5 }, { typ: "laengs", art: "fass", von: 0.78, bis: 0.87, tempo: 60, n: 2 }],
      turbo: [{ bei: 0.04, seite: 0 }, { bei: 0.36, seite: 0 }], kisten: [0.1, 0.26, 0.5, 0.71], tor: [0.95, 0.47], verkehr: { n: 7, gegen: true, arten: ["planwagen"] },
    }),
    garten: S({
      name: "Riesengarten", icon: "🐞", welt: 2500, farben: ["#8fd8ff", "#58a83c"],
      punkte: [[10, 12], [32, 8], [50, 17], [68, 8], [90, 12], [92, 34], [76, 42], [60, 34], [44, 42], [52, 58], [74, 60], [92, 72], [86, 91], [64, 90], [48, 78], [30, 88], [12, 90], [9, 69], [24, 56], [10, 36]],
      hoehen: [[0, 0], [0.12, 60], [0.25, 10], [0.38, 90], [0.5, 20], [0.63, 110], [0.76, 30], [0.88, 70]], kuppen: [0.18, 0.45, 0.7],
      rampen: [{ bei: 0.6, seite: 0, breit: 0.6 }], tunnel: [[0.32, 0.36]], blitzer: [0.06, 0.3, 0.56, 0.86], hindernisse: [{ typ: "quer", art: "ameise", bei: 0.22, takt: 7, n: 3, abstand: 0.07 }, { typ: "quer", art: "ameise", bei: 0.82, takt: 7, n: 3, abstand: 0.07, phase: 0.5 }],
      turbo: [{ bei: 0.04, seite: 0 }, { bei: 0.56, seite: 0 }], kisten: [0.1, 0.28, 0.48, 0.75], tor: [0.95, 0.41], verkehr: { n: 8, arten: ["marienkaefer", "schnecke"] },
    }),
  });

  D.POKALE.push({ name: "Winter-Pokal", icon: "⛄" }, { name: "Urzeit-Pokal", icon: "🦖" }, { name: "Mut-Pokal", icon: "🎃" }, { name: "Weltmeister-Pokal", icon: "🌍" });
  const neu = [
    { id: "q1", strecke: "winterdorf", art: "rennen", name: "Fahrt durchs Lichterdorf", text: "Es schneit, überall leuchten Lichter. Lenke früh, der Schnee ist rutschig!" },
    { id: "q2", strecke: "insel", art: "rennen", name: "Hinauf zur blauen Kuppel", text: "Steile Straßen zwischen weißen Häusern, unten glitzert das Meer." },
    { id: "q3", strecke: "winterdorf", spiegel: true, art: "sammeln", ziele: [45, 75, 110], stueck: ["geschenk", "geschenkgold"], name: "Die Geschenke-Fahrt", text: "Der Schlitten hat Geschenke verloren. Sammle sie ein, die goldenen zählen fünf!" },
    { id: "q4", strecke: "rennstrecke", art: "rennen", rausch: true, name: "Vollgas im Rennpalast", text: "Freie Bahn! Dein Nitro füllt sich von selbst, das deiner Gegner auch." },
    { id: "q5", strecke: "insel", spiegel: true, art: "duell", finale: true, boss: { name: "Käpt'n Knurr", tier: "hund", farbe: "#1f5f9c", wagen: "gleiter" }, name: "Duell mit Käpt'n Knurr", text: "Der Käpt'n kennt jede Kurve seiner Insel. Bleib in seinem Windschatten!" },
    { id: "r1", strecke: "garten", art: "rennen", name: "Klein wie ein Käfer", text: "Riesige Blumen, langsame Schnecken und eine Ameisenstraße." },
    { id: "r2", strecke: "dino", art: "rennen", name: "Bei den Dinos", text: "Sanfte Riesen am Straßenrand und kleine Dinos mitten auf der Bahn." },
    { id: "r3", strecke: "garten", spiegel: true, art: "slalom", name: "Slalom im Blumenbeet", text: "Schlängle dich durch die Fahnentore zwischen Käfern und Schnecken." },
    { id: "r4", strecke: "western", art: "rennen", name: "Ritt in den Sonnenuntergang", text: "Staub, rollende Fässer und Kutschen, die dir entgegenkommen." },
    { id: "r5", strecke: "dino", spiegel: true, art: "ko", finale: true, name: "Finale im Urzeittal", text: "Drei Runden, jede wirft einen raus. Wer bleibt übrig?" },
    { id: "s1", strecke: "baustelle", art: "rennen", name: "Helm auf und los", text: "Über Rampen und Stahlbrücken, vorbei an Baggern und rollenden Tonnen." },
    { id: "s2", strecke: "geister", art: "rennen", name: "Mitternacht im Moor", text: "Dunkel, neblig und voller freundlicher Gespenster. Traust du dich?" },
    { id: "s3", strecke: "western", spiegel: true, art: "sturm", lok: true, name: "Die Lok ist hinter dir", text: "Eine Dampflok jagt dich durchs Tal. Bleib auf Tempo, beim dritten Mal ist Schluss!" },
    { id: "s4", strecke: "achterbahn", art: "rennen", name: "Rauf, runter, rauf, runter", text: "Fünf riesige Berge hoch über dem Park. Bergab wirst du richtig schnell!" },
    { id: "s5", strecke: "geister", spiegel: true, art: "duell", finale: true, boss: { name: "Gräfin Mitternacht", tier: "katze", farbe: "#6a3f9a", wagen: "stachel" }, name: "Duell mit Gräfin Mitternacht", text: "Sie sieht im Dunkeln besser als du. Folge ihren Rücklichtern!" },
    { id: "t1", strecke: "robo", art: "rennen", rausch: true, name: "Straße der Zukunft", text: "Glasröhren, Drohnen und Nitro ohne Ende. Zünde es, so oft du kannst!" },
    { id: "t2", strecke: "achterbahn", spiegel: true, art: "flug", ziele: [7, 10, 13], name: "Bauchkribbeln", text: "Über jede Bergspitze hebst du ab. Wie lange bleibst du in der Luft?" },
    { id: "t3", strecke: "baustelle", spiegel: true, art: "etappe", name: "Feierabend!", text: "Die Uhr läuft! Schaffst du alle Etappentore, bevor die Baustelle schließt?" },
    { id: "t4", strecke: "robo", spiegel: true, art: "ueberholen", ziele: [10, 16, 22], name: "Feierabendverkehr 3000", text: "Überhole Robotaxis und Schwebebusse. Ganz knapp vorbei zählt doppelt!" },
    { id: "t5", strecke: "rennstrecke", spiegel: true, art: "duell", runden: 3, finale: true, boss: { name: "Zack, der Weltmeister", tier: "hase", farbe: "#f2b01e", wagen: "gold" }, name: "Das große Weltfinale", text: "Drei Runden gegen den Weltmeister. Alles, was du kannst, brauchst du jetzt!" },
  ];
  neu.forEach((l, i) => { l.nr = D.LEVEL.length; l.pokal = 16 + Math.floor(i / 5); if (l.art === "rennen") l.runden = 2; D.LEVEL.push(l); });
  D.WAGEN.push(
    { id: "panther", name: "Nachtpanther", ab: 235, tempo: 1.048, lenk: 1.17, nitro: 1.2, text: "Leise und wendig" },
    { id: "sternschnuppe", name: "Sternschnuppe", ab: 280, tempo: 1.046, lenk: 1.06, nitro: 1.6, text: "Nitro, Nitro, Nitro" },
  );
})(typeof window !== "undefined" ? window : globalThis);
