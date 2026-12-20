// Maakt een offline basiskaart voor het Zillertal: losse vectortegels (public/tiles/z/x/y.pbf)
// uit de dagelijkse Protomaps-build (OpenStreetMap, ODbL), plus lettertypes en sprites voor de stijl.
// Er worden alleen de tegels binnen de bounding box opgehaald via HTTP range requests
// (hetzelfde als `pmtiles extract`), dus geen bulk-download van een tegelserver.
// De tegels worden gebundeld in één bestand (public/tiles/tegels.bin + index.json): dat laadt en cachet
// veel sneller dan ruim duizend losse bestanden. De app leest het via een eigen MapLibre-protocol.
// Gebruik: npm run build-basemap [-- JJJJMMDD]
import { PMTiles } from "pmtiles";
import { mkdirSync, writeFileSync, existsSync, rmSync } from "node:fs";

const BBOX = [11.68, 47.03, 12.36, 47.37]; // west, zuid, oost, noord (gelijk aan fetch-openskimap)
const MINZOOM = 8;
const MAXZOOM = Number(process.env.MAXZOOM ?? 14);
const gisteren = new Date(Date.now() - 864e5).toISOString().slice(0, 10).replaceAll("-", "");
const BUILD = process.argv[2] ?? gisteren;
const UIT = new URL("../public/tiles/", import.meta.url);
const ASSETS = "https://protomaps.github.io/basemaps-assets";

const lon2x = (lon: number, z: number) => Math.floor(((lon + 180) / 360) * 2 ** z);
const lat2y = (lat: number, z: number) => {
  const r = (lat * Math.PI) / 180;
  return Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * 2 ** z);
};

const archief = new PMTiles(`https://build.protomaps.com/${BUILD}.pmtiles`);
const header = await archief.getHeader();
console.log(`Protomaps-build ${BUILD}: zoom ${header.minZoom}–${header.maxZoom}`);

const taken: [number, number, number][] = [];
for (let z = MINZOOM; z <= MAXZOOM; z++)
  for (let x = lon2x(BBOX[0], z); x <= lon2x(BBOX[2], z); x++)
    for (let y = lat2y(BBOX[3], z); y <= lat2y(BBOX[1], z); y++) taken.push([z, x, y]);

let bytes = 0, klaar = 0;
const tegels = new Map<string, Uint8Array>();
async function werker() {
  while (taken.length) {
    const [z, x, y] = taken.shift()!;
    const res = await archief.getZxy(z, x, y);
    klaar++;
    if (!res?.data) continue;
    tegels.set(`${z}/${x}/${y}`, new Uint8Array(res.data));
    bytes += res.data.byteLength;
    if (klaar % 200 === 0) console.log(`  ${klaar} tegels, ${(bytes / 1e6).toFixed(1)} MB`);
  }
}
await Promise.all(Array.from({ length: 8 }, werker));
rmSync(UIT, { recursive: true, force: true });
mkdirSync(UIT, { recursive: true });
const index: Record<string, [number, number]> = {};
const pakket = new Uint8Array(bytes);
let pos = 0;
for (const [k, d] of [...tegels].sort()) { index[k] = [pos, d.byteLength]; pakket.set(d, pos); pos += d.byteLength; }
writeFileSync(new URL("tegels.bin", UIT), pakket);
writeFileSync(new URL("index.json", UIT), JSON.stringify({ build: BUILD, bbox: BBOX, minzoom: MINZOOM, maxzoom: MAXZOOM, bytes,
  attributie: "© OpenStreetMap-bijdragers (ODbL) · Protomaps", tegels: index }));
console.log(`Tegels: ${tegels.size}, ${(bytes / 1e6).toFixed(1)} MB`);

// Lettertypes (alleen Latijnse bereiken) en sprites voor de Protomaps-stijl
const fonts = ["Noto Sans Regular", "Noto Sans Medium", "Noto Sans Italic"];
const ranges = ["0-255", "256-511", "8192-8447"];
for (const f of fonts)
  for (const r of ranges) {
    const doel = new URL(`../public/fonts/${f}/${r}.pbf`, import.meta.url);
    if (existsSync(doel)) continue;
    const res = await fetch(`${ASSETS}/fonts/${encodeURIComponent(f)}/${r}.pbf`);
    if (!res.ok) { console.warn(`  font ${f} ${r}: HTTP ${res.status}`); continue; }
    mkdirSync(new URL(".", doel), { recursive: true });
    writeFileSync(doel, new Uint8Array(await res.arrayBuffer()));
  }
for (const thema of ["light", "dark"])
  for (const ext of [".json", ".png", "@2x.json", "@2x.png"]) {
    const res = await fetch(`${ASSETS}/sprites/v4/${thema}${ext}`);
    if (!res.ok) { console.warn(`  sprite ${thema}${ext}: HTTP ${res.status}`); continue; }
    mkdirSync(new URL("../public/sprites/", import.meta.url), { recursive: true });
    writeFileSync(new URL(`../public/sprites/${thema}${ext}`, import.meta.url), new Uint8Array(await res.arrayBuffer()));
  }
console.log("Lettertypes en sprites klaar.");
