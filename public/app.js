// Turbo Kart als eigene App: Fahrerprofile, Levelauswahl, Rennen, Einstellungen. Das Spiel selbst steckt in kart.js und kart-bild.js.
(function () {
  "use strict";
  const K = window.LN_KART, B = window.LN_KART_BILD, VER = window.TK_VERSION, TEST = window.TK_TEST || {};
  const KEY = "turbokart-v1", BAK = KEY + "-bak", app = document.getElementById("app");
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const zufall = () => (Math.random() * 4294967296) >>> 0;
  const FARBEN = ["#7b6cff", "#ef5a3c", "#2f9fe8", "#2fb58f", "#ff6fae", "#f2b01e", "#5b5866", "#ffffff"];
  const FIGUREN = [
    { id: "hund", name: "Hund", tier: "hund" }, { id: "fuchs", name: "Fuchs", tier: "fuchs" }, { id: "katze", name: "Katze", tier: "katze" }, { id: "hase", name: "Hase", tier: "hase" }, { id: "dachs", name: "Dachs", tier: "dachs" },
    { id: "zoepfe", name: "Zöpfe", tier: "puppe", haar: "#c9762e", frisur: "zoepfe", schleife: true }, { id: "pferdeschwanz", name: "Pferdeschwanz", tier: "puppe", haar: "#e8b94a", frisur: "pferdeschwanz" }, { id: "locken", name: "Locken", tier: "puppe", haar: "#4a2f22", frisur: "locken" }, { id: "kurz", name: "Kurzhaar", tier: "puppe", haar: "#6b4630", frisur: "kurz" },
  ];
  const figurVon = (p) => { const f = FIGUREN.find((x) => x.id === p.figur) || FIGUREN[0]; return { name: f.name, tier: f.tier, haar: f.haar, frisur: f.frisur, schleife: f.schleife, farbe: p.farbe }; };
  const TIER = { fell: "#c98a4b", dunkel: "#8a5a2b", halsband: true };

  // ---------- Speicher ----------
  function lesen(key) { try { return JSON.parse(localStorage.getItem(key) || "null"); } catch (e) { return null; } }
  function pruefen(o) {
    const s = { v: 1, ton: true, aktiv: 0, fahrer: [] };
    if (!o || typeof o !== "object") return s;
    s.ton = o.ton !== false;
    for (const p of Array.isArray(o.fahrer) ? o.fahrer.slice(0, 8) : []) if (p && typeof p === "object") s.fahrer.push({ name: String(p.name || "Fahrer").slice(0, 16), figur: FIGUREN.some((f) => f.id === p.figur) ? p.figur : "hund", farbe: FARBEN.indexOf(p.farbe) >= 0 ? p.farbe : FARBEN[0], rechnen: p.rechnen === "minus" ? "minus" : "einmaleins", stand: K.standLesen(p.stand) });
    s.aktiv = Math.max(0, Math.min(s.fahrer.length - 1, Math.floor(Number(o.aktiv) || 0)));
    return s;
  }
  const gelesen = lesen(KEY), S = pruefen(gelesen && gelesen.fahrer ? gelesen : lesen(BAK));
  function speichern() { try { const t = JSON.stringify(S); localStorage.setItem(KEY, t); localStorage.setItem(BAK, t); } catch (e) { toast("Speichern geht hier gerade nicht."); } }
  const ich = () => S.fahrer[S.aktiv];

  // Fortschritt aus den Lernapps: nur lesen, dort ändert sich nichts. Geht, wenn sie im selben Browser laufen.
  function ausLernapps() {
    const l = lesen("lernnest-v1"), p = lesen("puppenstube-v1"), aus = [];
    if (l && l.spiele && l.spiele.kart && (l.spiele.kart.runden || l.spiele.kart.siege)) aus.push({ id: "lernnest", name: "Lernnest", stand: l.spiele.kart });
    if (p && p.kart && (p.kart.runden || p.kart.siege)) aus.push({ id: "puppenstube", name: "Puppenstube", stand: p.kart });
    return aus;
  }

  // ---------- Ansichten ----------
  let ui = { ansicht: S.fahrer.length ? "start" : "neu", entwurf: null, level: null }, spiel = null, toastTimer = 0;
  function toast(text) { const t = document.getElementById("toast"); t.textContent = text; t.classList.add("da"); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("da"), 2600); }
  const kopf = (rechts) => `<header class="kopf"><div class="kopf-innen"><h1>Turbo Kart</h1><div class="rechts">${rechts || ""}</div></div></header>`;
  const bild = (f) => `<canvas width="200" height="168" data-figur='${esc(JSON.stringify(f))}' aria-hidden="true"></canvas>`;

  function start() {
    const p = ich();
    return kopf(`<button class="fahrer-chip" data-act="fahrer" aria-label="Fahrer wechseln">${bild(figurVon(p))}<span>${esc(p.name)}</span></button><button data-act="ton" aria-label="${S.ton ? "Ton ausschalten" : "Ton einschalten"}">${S.ton ? "🔊" : "🔇"}</button><button data-act="mehr" aria-label="Einstellungen">⚙️</button>`) +
      `<main>${K.auswahl({ stand: p.stand, gewaehlt: ui.level, sperre: "", kosten: "", ding: ding(p) })}</main>`;
  }
  const ding = (p) => (p.figur === "hund" ? "Knochen" : "Glitzersterne");
  function fahrer() {
    return kopf(`<button data-act="start">Zurück</button>`) + `<main><section class="karte"><h2>Wer fährt?</h2><div class="fahrerliste">${S.fahrer.map((p, i) => `<button class="figur${i === S.aktiv ? " an" : ""}" data-act="waehle" data-arg="${i}">${bild(figurVon(p))}${esc(p.name)}<small>★ ${K.sterneGesamt(p.stand)}</small></button>`).join("")}
      ${S.fahrer.length < 8 ? `<button class="figur" data-act="neu"><span style="font-size:52px;line-height:84px">＋</span><br>Neu</button>` : ""}</div><p class="leise klein">Jeder Fahrer hat eigene Sterne, Autos und Zahlen.</p></section></main>`;
  }
  function neu() {
    const e = ui.entwurf || (ui.entwurf = { name: "", figur: "hund", farbe: FARBEN[0], rechnen: "einmaleins", index: null }), alt = e.index != null;
    return kopf(S.fahrer.length ? `<button data-act="${alt ? "mehr" : "fahrer"}">Zurück</button>` : "") + `<main><section class="karte"><h2>${alt ? "Fahrer ändern" : S.fahrer.length ? "Neuer Fahrer" : "Willkommen am Start!"}</h2>
        <label for="name">Wie heißt du?</label><input class="feld" id="name" maxlength="16" autocomplete="off" value="${esc(e.name)}" placeholder="Dein Rennname">
        <p><b>Wer sitzt am Steuer?</b></p><div class="figuren">${FIGUREN.map((f) => `<button class="figur${e.figur === f.id ? " an" : ""}" data-act="figur" data-arg="${f.id}" aria-pressed="${e.figur === f.id}">${bild(figurVon({ figur: f.id, farbe: e.farbe }))}${f.name}</button>`).join("")}</div>
        <p><b>Farbe deines Karts</b></p><div class="farben">${FARBEN.map((f, i) => `<button class="farbe${e.farbe === f ? " an" : ""}" style="background:${f}" data-act="farbe" data-arg="${i}" aria-label="Farbe ${i + 1}" aria-pressed="${e.farbe === f}"></button>`).join("")}</div>
        <p><b>Rechenaufgaben im Zahlentor</b></p><div class="wahl"><button class="ks-chip${e.rechnen === "einmaleins" ? " an" : ""}" data-act="rechnen" data-arg="einmaleins">Einmaleins</button><button class="ks-chip${e.rechnen === "minus" ? " an" : ""}" data-act="rechnen" data-arg="minus">Minus</button></div>
        <button class="btn haupt gross" data-act="fertig">${alt ? "Speichern" : "Los geht's!"}</button></section></main>`;
  }
  function mehr() {
    const p = ich(), alt = ausLernapps(), z = p.stand.zahlen, w = window.LN_ZAHLENBILDER, ns = Object.keys(z).map(Number), sitzt = ns.filter((n) => z[n].r >= 4), uebt = ns.filter((n) => z[n].r < 2);
    return kopf(`<button data-act="start">Zurück</button>`) + `<main>
      <section class="karte"><h2>${esc(p.name)}</h2><button class="btn" data-act="aendern">Figur und Farbe ändern</button>${ui.sicher ? `<button class="btn weg" data-act="loeschen">Ja, mit allen Sternen löschen</button>` : `<button class="btn" data-act="loeschen-frage">Fahrer löschen</button>`}</section>
      <section class="karte"><h2>Alle Level öffnen</h2><p>Zum Ausprobieren oder für Ungeduldige. Sterne und Pokale sammelst du trotzdem.</p><div class="wahl"><button class="ks-chip${p.stand.tor.alle ? "" : " an"}" data-act="kart-tor" data-arg="alle:0">Nacheinander freispielen</button><button class="ks-chip${p.stand.tor.alle ? " an" : ""}" data-act="kart-tor" data-arg="alle:1">Alles offen</button></div></section>
      <section class="karte"><h2>Zahlen im Kopf</h2><p>${ns.length ? `${ns.length} Zahlen waren schon dran, ${sitzt.length} sitzen richtig gut.` : "Schalte bei der Levelauswahl das Zahlentor ein, dann siehst du hier, was schon sitzt."}</p>${uebt.length ? `<p class="leise">Noch üben: ${uebt.slice(0, 12).map((n) => n + " " + esc(w[n - 1])).join(", ")}</p>` : ""}</section>
      ${alt.length ? `<section class="karte"><h2>Fortschritt aus der Lernapp</h2><p>Übernimmt Sterne, Siege und Zahlen für ${esc(p.name)}. In der Lernapp bleibt alles, wie es ist.</p>${alt.map((a) => `<button class="btn" data-act="holen" data-arg="${a.id}">Aus ${a.name} übernehmen</button>`).join("")}</section>` : ""}
      <section class="karte"><h2>Sichern und umziehen</h2><p>Kopiere den Text und füge ihn auf dem anderen Gerät hier ein.</p><textarea class="feld" id="sicherung" aria-label="Sicherung" spellcheck="false" autocomplete="off" placeholder="Hier erscheint deine Sicherung, oder füge eine ein."></textarea><button class="btn" data-act="sichern">Sicherung anzeigen und kopieren</button><button class="btn" data-act="laden">Eingefügte Sicherung laden</button></section>
      <p class="leise klein">Version ${VER.n} vom ${VER.date.split("-").reverse().join(".")}. Alles bleibt auf diesem Gerät, es wird nichts verschickt.</p></main>`;
  }
  function rennen() {
    return `<div class="rennen"><main class="spiel spiel-kart"><div class="renn-kopf"><button data-act="abbrechen" aria-label="Rennen beenden">✕</button><b>Turbo Kart</b><button data-act="pause" aria-label="Pause">⏸</button></div><div class="run-platz"><canvas class="spielfeld" aria-label="Rennstrecke"></canvas></div>
      <div class="steuerung"><button data-spiel="links" aria-label="Nach links">◀</button><button class="item-knopf" data-spiel="item" aria-label="Item oder Nitro">Item</button><button data-spiel="rechts" aria-label="Nach rechts">▶</button></div></main></div>`;
  }
  function render() {
    if (spiel && ui.ansicht !== "rennen") { spiel.stopp(); spiel = null; }
    app.innerHTML = { start, fahrer, neu, mehr, rennen }[ui.ansicht]();
    app.querySelectorAll("canvas[data-figur]").forEach((c) => { try { B.figur(c, JSON.parse(c.getAttribute("data-figur")), { tier: TIER }); } catch (e) { /* Bild ist nur Schmuck */ } });
  }
  function gehe(ansicht, mehrUi) { ui = Object.assign({ ansicht, entwurf: null, level: ui.level, sicher: false }, mehrUi); render(); window.scrollTo(0, 0); }

  // ---------- Rennen ----------
  function losfahren(level) {
    gehe("rennen"); const p = ich(), figur = figurVon(p), andere = FIGUREN.filter((f) => f.id !== p.figur && f.tier !== "dachs"), n = zufall(), farben = FARBEN.filter((f) => f !== p.farbe && f !== "#ffffff");
    const gegner = [0, 1, 2].map((i) => { const f = andere[(n + i * 3) % andere.length]; return Object.assign(figurVon({ figur: f.id, farbe: farben[(n + i * 2) % farben.length] }), { name: f.name }); });
    ui.fahrt = level; if (level !== "tag") ui.level = level;
    spiel = K.starte(app.querySelector(".spiel"), { seed: zufall(), manuell: !!TEST.manuell, level, stand: p.stand, bilder: window.LN_ZAHLENBILDER, rechnen: p.rechnen, toene: S.ton, sammel: p.figur === "hund" ? "knochen" : "stern", tier: TIER, gegner, fahrer: figur, onEnde: (erg) => vorbei(erg) });
  }
  function vorbei(erg) {
    const p = ich(), st = p.stand, r = K.eintragen(st, erg), rekord = erg.punkte > st.best && !erg.abbruch;
    st.runden++; if (erg.platz === 1) st.siege++; if (rekord) st.best = erg.punkte; if (r.neuFrei) ui.level = r.neuFrei.nr; speichern(); spiel = null;
    if (erg.abbruch) { gehe("start"); return; }
    const box = app.querySelector(".spiel"); if (!box) return;
    const el = document.createElement("div"), weiter = r.neuFrei ? r.neuFrei.nr : !erg.tag && erg.sterne && K.LEVEL[erg.level + 1] && K.weltVon(erg.level + 1) === K.weltVon(erg.level) && K.offen(st, erg.level + 1) ? erg.level + 1 : null; el.className = "spiel-ende";
    el.innerHTML = `<div class="dialog" role="dialog" aria-label="Ergebnis">${K.ergebnisHtml(erg, r, ding(p))}<p class="leise">${erg.punkte} Punkte${rekord ? ", neuer Rekord!" : ""}</p><div class="knopfzeile">${weiter != null ? `<button class="btn haupt" data-act="fahr" data-arg="${weiter}">Nächstes Level</button>` : ""}<button class="btn${weiter != null ? "" : " haupt"}" data-act="fahr" data-arg="${erg.tag ? "tag" : erg.level}">Noch mal</button><button class="btn" data-act="start">Levelauswahl</button></div></div>`;
    box.appendChild(el);
  }
  function pauseZeigen() {
    const box = app.querySelector(".spiel"); if (!spiel || !box || box.querySelector(".spiel-ende") || box.querySelector(".kart-frage")) return;
    spiel.pause(true); const el = document.createElement("div"); el.className = "spiel-ende"; el.innerHTML = `<div class="dialog" role="dialog" aria-label="Pause"><h2>Pause</h2><button class="btn haupt" data-act="weiter">Weiter</button><button class="btn" data-act="abbrechen">Beenden</button></div>`; box.appendChild(el);
  }

  // ---------- Bedienung ----------
  const nameMerken = () => { const n = document.getElementById("name"); if (n && ui.entwurf) ui.entwurf.name = n.value; };
  document.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-act]"); if (!b || b.disabled) return; const a = b.dataset.act, arg = b.dataset.arg, y = window.scrollY;
    switch (a) {
      case "start": gehe("start"); return;
      case "fahrer": gehe("fahrer"); return;
      case "mehr": gehe("mehr"); return;
      case "ton": S.ton = !S.ton; speichern(); render(); window.scrollTo(0, y); return;
      case "waehle": S.aktiv = Number(arg); speichern(); ui.level = null; gehe("start"); return;
      case "neu": gehe("neu"); return;
      case "aendern": { const p = ich(); gehe("neu", { entwurf: { name: p.name, figur: p.figur, farbe: p.farbe, rechnen: p.rechnen, index: S.aktiv } }); return; }
      case "figur": nameMerken(); ui.entwurf.figur = arg; render(); window.scrollTo(0, y); return;
      case "farbe": nameMerken(); ui.entwurf.farbe = FARBEN[Number(arg)]; render(); window.scrollTo(0, y); return;
      case "rechnen": nameMerken(); ui.entwurf.rechnen = arg; render(); window.scrollTo(0, y); return;
      case "fertig": {
        nameMerken(); const e = ui.entwurf, d = { name: e.name.trim().slice(0, 16) || (FIGUREN.find((f) => f.id === e.figur) || FIGUREN[0]).name, figur: e.figur, farbe: e.farbe, rechnen: e.rechnen };
        if (e.index != null) Object.assign(S.fahrer[e.index], d); else { S.fahrer.push(Object.assign(d, { stand: K.standLesen({}) })); S.aktiv = S.fahrer.length - 1; ui.level = null; }
        speichern(); gehe("start"); return;
      }
      case "loeschen-frage": ui.sicher = true; render(); window.scrollTo(0, y); return;
      case "loeschen": S.fahrer.splice(S.aktiv, 1); S.aktiv = 0; ui.level = null; speichern(); gehe(S.fahrer.length ? "start" : "neu"); return;
      case "holen": { const q = ausLernapps().find((x) => x.id === arg); if (!q) return; const p = ich(), neuS = K.standLesen(q.stand), t = p.stand; for (const id of Object.keys(neuS.level)) { const x = t.level[id]; if (!x || neuS.level[id].s > x.s) t.level[id] = neuS.level[id]; } t.frei = Math.max(t.frei, neuS.frei); t.siege = Math.max(t.siege, neuS.siege); t.best = Math.max(t.best, neuS.best); for (const n of Object.keys(neuS.zahlen)) if (!t.zahlen[n]) t.zahlen[n] = neuS.zahlen[n]; speichern(); toast("Übernommen!"); gehe("start"); return; }
      case "sichern": { const f = document.getElementById("sicherung"); f.value = JSON.stringify(S); f.select(); const ok = () => toast("Kopiert!"); if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(f.value).then(ok, () => toast("Bitte den Text von Hand kopieren.")); else toast("Bitte den Text von Hand kopieren."); return; }
      case "laden": { let o = null; try { o = JSON.parse(document.getElementById("sicherung").value); } catch (e) { /* unten gemeldet */ } const neuS = pruefen(o); if (!neuS.fahrer.length) { toast("Das ist keine Turbo-Kart-Sicherung."); return; } Object.assign(S, neuS); ui.level = null; speichern(); toast("Sicherung geladen!"); gehe("start"); return; }
      case "kart-level": ui.level = Number(arg); render(); { const k = app.querySelector(".ks-start"); if (k) k.scrollIntoView({ block: "start" }); } return;
      case "kart-tor": if (K.torSetzen(ich().stand, arg)) { if (arg.indexOf("welt:") === 0) ui.level = null; speichern(); render(); window.scrollTo(0, y); } return;
      case "spiel-start": { const st = ich().stand; losfahren(arg === "kart:tag" ? "tag" : ui.level != null && K.offen(st, ui.level) && K.weltVon(ui.level) === st.tor.welt ? ui.level : K.neuestes(st, st.tor.welt)); return; }
      case "fahr": losfahren(arg === "tag" ? "tag" : Number(arg)); return;
      case "abbrechen": if (spiel) spiel.ende(); else gehe("start"); return;
      case "pause": pauseZeigen(); return;
      case "weiter": { const el = app.querySelector(".spiel-ende"); if (el) el.remove(); if (spiel) spiel.pause(false); return; }
    }
  });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") { speichernWennDa(); if (spiel) pauseZeigen(); } });
  const speichernWennDa = () => { if (S.fahrer.length) speichern(); };
  render();
  if (TEST.offen) window.__TK = { S, spiel: () => spiel, ui: () => ui, speichern };
  if ("serviceWorker" in navigator && location.protocol !== "file:" && !TEST.ohneSw) navigator.serviceWorker.register("sw.js").catch(() => {});
})();
