# Turbo Kart

Eigenständiges Rennspiel (Web-App, ohne Build) für zwei Kinder und ihren Vater. Entstanden aus dem Turbo Kart der Lernapps `lern-app-em` und `lern-app-e`. Dort bleibt die ältere Fassung bestehen, hier wird weiterentwickelt. Nichts von hier dorthin übertragen, außer der Vater wünscht es.

- `public/kart-strecken.js`, `kart-strassen.js`, `kart-reise.js` und `kart-welttour.js`: Strecken, Level, Garage (nur Daten). `kart.js`: Spiellogik, Fragen, Spielstand, Auswahlseite. `kart-bild.js`, `kart-strasse-bild.js`, `kart-reise-bild.js` und `kart-welttour-bild.js`: Zeichnen. `app.js`: Profile, Einstellungen, Rahmen.
- Nur eigene Figuren, Autos, Strecken und Namen. Nichts aus anderen Spielen nachbauen.
- Vor jedem Hochladen: `npm test` und `npm run e2e` grün (ohne Playwright-Browser `CHROME_PATH` setzen), Version in `version.js` und `sw.js` erhöhen. Vor jedem Merge den Vater fragen.
- Spielstand nie kaputtmachen: Schlüssel `turbokart-v1`, neue Felder in `standLesen()` mit Standardwert ergänzen.
- Keine echten Namen, Noten oder Fotos ins Repository.
- Texte: deutsch mit ß, Du-Form, kurz und ermutigend, keine langen Gedankenstriche.
