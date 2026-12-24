// Zeichnet die App-Symbole mit derselben Kartfigur wie im Spiel: node tools/baue-icons.mjs
import { chromium } from "playwright"; import fs from "node:fs";
const pub = new URL("../public/", import.meta.url), b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined }), p = await b.newPage();
await p.setContent("<canvas id=c></canvas>"); for (const f of ["kart-strecken.js", "kart-strassen.js", "kart-reise.js", "kart-welttour.js", "kart.js", "kart-reise-bild.js", "kart-welttour-bild.js", "kart-strasse-bild.js", "kart-bild.js"]) await p.addScriptTag({ content: fs.readFileSync(new URL(f, pub), "utf8") });
for (const n of [180, 192, 512]) {
  const url = await p.evaluate((n) => {
    const cv = document.getElementById("c"); cv.width = cv.height = n; const c = cv.getContext("2d"), H = window.LN_KART_BILD, k = n / 100; c.save(); c.scale(k, k);
    const g = c.createLinearGradient(0, 0, 0, 52); g.addColorStop(0, "#1b1640"); g.addColorStop(1, "#ff7a5c"); c.fillStyle = g; c.fillRect(0, 0, 100, 54); H.kreis(c, 50, 47, 17, "#ffd76a");
    c.fillStyle = "#2b2458"; for (let i = 0, x = 0; x < 100; i++) { const b2 = 7 + (i * 5) % 6, h = 8 + (i * 11) % 17; if (x < 26 || x > 70) c.fillRect(x, 54 - h, b2 - 0.6, h); x += b2; }
    c.fillStyle = "#3a8f6a"; c.fillRect(0, 54, 100, 46); H.eck(c, [[44, 54], [56, 54], [112, 100], [-12, 100]], "#4a4b68"); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const y0 = 54 + 46 * (i / 5) ** 1.5, y1 = 54 + 46 * ((i + 1) / 5) ** 1.5, x = (y) => 50 + s * (6 + ((y - 54) / 46) * 56), w = (y) => 1 + ((y - 54) / 46) * 7; H.eck(c, [[x(y0), y0], [x(y0) + s * w(y0), y0], [x(y1) + s * w(y1), y1], [x(y1), y1]], i % 2 ? "#ffffff" : "#ef5a3c"); }
    c.restore(); const kart = document.createElement("canvas"); kart.width = n * 0.8; kart.height = n * 0.7; H.figur(kart, { tier: "fuchs", farbe: "#7b6cff", wagen: "flitzer" }); c.drawImage(kart, n * 0.1, n * 0.25); return cv.toDataURL("image/png");
  }, n);
  fs.writeFileSync(new URL(`icon-${n}.png`, pub), Buffer.from(url.split(",")[1], "base64"));
}
await b.close();
