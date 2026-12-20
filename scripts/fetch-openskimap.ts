// Downloadt de wereldwijde OpenSkiMap-GeoJSON (pistes, liften, skigebieden) als stream
// en bewaart alleen wat binnen het Zillertal (+ Wildkogel) valt.
// Data © OpenStreetMap-bijdragers, ODbL — via OpenSkiMap.org.
// Gebruik: npm run fetch-openskimap
import { writeFileSync, mkdirSync } from "node:fs";

/** [west, zuid, oost, noord] — Fügen/Spieljoch t/m Hintertux, Krimml en Wildkogel */
const BBOX: [number, number, number, number] = [11.68, 47.03, 12.36, 47.37];
const BRON = "https://tiles.openskimap.org/geojson";
const UIT = new URL("../data/geo/", import.meta.url);

type Feature = { type: "Feature"; geometry: { type: string; coordinates: unknown }; properties: Record<string, any> };

function* punten(c: unknown): Generator<[number, number]> {
  if (Array.isArray(c) && typeof c[0] === "number") yield [c[0] as number, c[1] as number];
  else if (Array.isArray(c)) for (const x of c) yield* punten(x);
}
function binnen(f: Feature) {
  for (const [lon, lat] of punten(f.geometry.coordinates))
    if (lon >= BBOX[0] && lon <= BBOX[2] && lat >= BBOX[1] && lat <= BBOX[3]) return true;
  return false;
}
/** coördinaten afronden op ~1 m en hoogte weglaten: scheelt veel bytes */
function rond(c: unknown): unknown {
  if (Array.isArray(c) && typeof c[0] === "number") return [+(+c[0]).toFixed(5), +(+c[1]).toFixed(5)];
  return Array.isArray(c) ? c.map(rond) : c;
}
const gebieden = (p: Record<string, any>) =>
  (p.skiAreas ?? []).map((s: any) => ({ id: s.properties?.id, naam: s.properties?.name }));
const osm = (p: Record<string, any>) => (p.sources ?? []).map((s: any) => s.id).join(",");

const SLANKER: Record<string, (p: Record<string, any>) => Record<string, unknown> | null> = {
  runs: (p) =>
    p.uses?.some((u: string) => u === "downhill" || u === "sled")
      ? {
          id: p.id, naam: p.name, ref: p.ref, moeilijkheid: p.difficulty, gebruik: p.uses,
          grooming: p.grooming, verlicht: p.lit, status: p.status, gebieden: gebieden(p), osm: osm(p),
          ...(p.elevationProfile?.heights?.length
            ? { hoogteBoven: Math.round(Math.max(...p.elevationProfile.heights)), hoogteOnder: Math.round(Math.min(...p.elevationProfile.heights)) }
            : {}),
        }
      : null,
  lifts: (p) => ({
    id: p.id, naam: p.name, ref: p.ref, type: p.liftType, status: p.status, capaciteit: p.capacity,
    duur: p.duration, gebieden: gebieden(p), osm: osm(p),
  }),
  ski_areas: (p) => ({
    id: p.id, naam: p.name, status: p.status, websites: p.websites, osm: osm(p),
    statistieken: p.statistics ? { runs: p.statistics.runs?.byActivity?.downhill, lifts: p.statistics.lifts } : undefined,
  }),
};

async function haal(naam: keyof typeof SLANKER) {
  const res = await fetch(`${BRON}/${naam}.geojson`, { headers: { "User-Agent": "zillertal-skigids (private build script)" } });
  if (!res.ok || !res.body) throw new Error(`${naam}: HTTP ${res.status}`);
  const gehouden: Feature[] = [];
  let rest = "";
  let gelezen = 0;
  const decoder = new TextDecoder();
  const verwerk = (regel: string) => {
    regel = regel.trim().replace(/,$/, "");
    if (!regel.startsWith('{"geometry"') && !regel.startsWith('{"type": "Feature"') && !regel.startsWith('{"type":"Feature"')) return;
    let f: Feature;
    try { f = JSON.parse(regel); } catch { return; }
    gelezen++;
    if (!binnen(f)) return;
    const props = SLANKER[naam](f.properties);
    if (!props) return;
    gehouden.push({ type: "Feature", geometry: { type: f.geometry.type, coordinates: rond(f.geometry.coordinates) }, properties: props });
  };
  for await (const chunk of res.body as unknown as AsyncIterable<Uint8Array>) {
    rest += decoder.decode(chunk, { stream: true });
    const regels = rest.split("\n");
    rest = regels.pop() ?? "";
    regels.forEach(verwerk);
  }
  verwerk(rest);
  mkdirSync(UIT, { recursive: true });
  const fc = {
    type: "FeatureCollection",
    attributie: "© OpenStreetMap-bijdragers (ODbL), via OpenSkiMap.org",
    opgehaald: new Date().toISOString().slice(0, 10),
    bbox: BBOX,
    features: gehouden,
  };
  writeFileSync(new URL(`${naam}.geojson`, UIT), JSON.stringify(fc));
  console.log(`${naam}: ${gelezen} gelezen → ${gehouden.length} in het Zillertal`);
}

for (const n of ["ski_areas", "lifts", "runs"] as const) await haal(n);
