# Turbo Kart

Ein eigenes Rennspiel für den Browser: 104 Level auf fünfzig Strecken in zwei Welten, mit Zahlentraining während der Fahrt. Reines JavaScript ohne Build, läuft offline als Web-App auf iPad und Handy.

- **Straßen-Welt:** 60 Level auf dreißig Strecken mit Bergen und Tälern, Tunneln, Brücken, Verkehr, Nebel, Sandsturm und Nitro
- **Kart-Welt:** 44 Level auf zwanzig bunten Strecken
- **Schwierigkeit:** fünf Stufen oder Automatik, dazu Garage und Rennen des Tages
- **Zahlentor:** Schranke, Spurwahl, «Stimmt das?» und Code-Koffer, mit Zahlenbildern oder Rechenaufgaben

Ausprobieren: `node tools/server.mjs` und http://localhost:8080 öffnen. Testen: `npm test` und `npm run e2e`.

## Veröffentlichen

Bei jeder Änderung in `public/` die Nummer in `public/version.js` und den Cache-Namen in `public/sw.js` gemeinsam erhöhen. Der Workflow «Testen und veröffentlichen» prüft alles und lädt `public/` auf GitHub Pages (Settings → Pages → Source: «GitHub Actions»).

Alle Spielstände bleiben auf dem Gerät. Speicherschlüssel: `turbokart-v1`, nie ändern.
