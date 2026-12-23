// Version, Offline-Liste und Dateien passen zusammen: node tools/test-app.mjs
import fs from "node:fs"; import vm from "node:vm";
const pub = new URL("../public/", import.meta.url), lies = (f) => fs.readFileSync(new URL(f, pub), "utf8"); let n = 0, fehler = 0;
const ok = (b, t) => { n++; if (!b) { fehler++; console.log("FEHLER:", t); } };
const v = Number(lies("version.js").match(/n: (\d+)/)[1]), sw = lies("sw.js"), html = lies("index.html");
ok(sw.includes(`"turbokart-v${v}"`), "Cache-Name passt zur Version");
const liste = JSON.parse(sw.match(/const FILES = (\[.*?\]);/)[1]), da = fs.readdirSync(pub).filter((f) => f !== "sw.js");
for (const f of liste) ok(f === "./" || da.includes(f), `Offline-Datei fehlt: ${f}`); for (const f of da) ok(liste.includes(f), `nicht in der Offline-Liste: ${f}`);
for (const m of html.matchAll(/(?:src|href)="([^"]+)"/g)) ok(da.includes(m[1]), `index.html verweist auf ${m[1]}`);
const ctx = { window: {} }; vm.runInNewContext(lies("zahlenbilder.js"), ctx); ok(ctx.window.LN_ZAHLENBILDER.length === 100 && ctx.window.LN_ZAHLENBILDER.every((w) => typeof w === "string" && w.length > 1), "hundert Zahlenbilder");
JSON.parse(lies("manifest.webmanifest")); for (const f of da.filter((x) => /\.(js|css|html)$/.test(x))) ok(!/https?:\/\/(?!localhost)/.test(lies(f).replace(/http:\/\/www\.w3\.org[^"]*/g, "")), `${f} lädt nichts von fremden Servern`);
console.log(`App: ${n} Prüfungen, ${fehler} Fehler`); process.exit(fehler ? 1 : 0);
