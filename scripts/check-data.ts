// Controleert alle data in /data tegen het schema en de onderzoeksregels:
// elk item heeft een bron, elke bronId bestaat, ids zijn uniek, verwijzingen kloppen.
// Gebruik: npm run check-data
import { readFileSync, existsSync } from "node:fs";
import { z } from "zod";
import { Bron, Config, Gebied, Hut, Regio, Route } from "../src/schema.ts";

const fouten: string[] = [];
const waarschuwingen: string[] = [];

function lees<T>(bestand: string, schema: z.ZodType<T>): T | undefined {
  const pad = new URL(`../data/${bestand}`, import.meta.url);
  if (!existsSync(pad)) {
    waarschuwingen.push(`${bestand} ontbreekt nog`);
    return undefined;
  }
  const res = schema.safeParse(JSON.parse(readFileSync(pad, "utf8")));
  if (!res.success) {
    for (const i of res.error.issues) fouten.push(`${bestand} › ${i.path.join(".")}: ${i.message}`);
    return undefined;
  }
  return res.data;
}

const bronnen = lees("bronnen.json", z.array(Bron)) ?? [];
const config = lees("config.json", Config);
const regios = lees("regios.json", z.array(Regio)) ?? [];
const gebieden = lees("gebieden.json", z.array(Gebied)) ?? [];
const hutten = lees("hutten.json", z.array(Hut)) ?? [];
const routes = lees("routes.json", z.array(Route)) ?? [];

const bronSet = new Set<string>();
for (const b of bronnen) {
  if (bronSet.has(b.id)) fouten.push(`bron-id dubbel: ${b.id}`);
  bronSet.add(b.id);
}
const gebruikt = new Set<string>();

// Loop recursief door alles en controleer elke bronId / bronIds.
function controleerBronnen(obj: unknown, pad: string) {
  if (Array.isArray(obj)) return obj.forEach((x, i) => controleerBronnen(x, `${pad}[${i}]`));
  if (obj && typeof obj === "object") {
    for (const [k, v] of Object.entries(obj)) {
      if (k === "bronId" && typeof v === "string") check(v, pad);
      else if (k === "bronIds" && Array.isArray(v)) v.forEach((id) => check(id, pad));
      else controleerBronnen(v, `${pad}.${k}`);
    }
  }
}
function check(id: string, pad: string) {
  gebruikt.add(id);
  if (!bronSet.has(id)) fouten.push(`${pad}: onbekende bron "${id}"`);
}
controleerBronnen({ config, regios, gebieden, hutten, routes }, "data");

function uniek(naam: string, ids: string[]) {
  const s = new Set<string>();
  for (const id of ids) {
    if (s.has(id)) fouten.push(`${naam}: id dubbel: ${id}`);
    s.add(id);
  }
  return s;
}
const gebiedIds = uniek("gebieden", gebieden.map((g) => g.id));
const regioIds = uniek("regios", regios.map((r) => r.id));
uniek("hutten", hutten.map((h) => h.id));
uniek("routes", routes.map((r) => r.id));
uniek("instappunten", gebieden.flatMap((g) => g.instappunten.map((i) => i.id)));

for (const g of gebieden) if (!regioIds.has(g.regioId)) fouten.push(`gebied ${g.id}: onbekende regio ${g.regioId}`);
for (const r of regios) for (const g of r.gebiedIds) if (!gebiedIds.has(g)) fouten.push(`regio ${r.id}: onbekend gebied ${g}`);
for (const h of hutten) {
  if (!gebiedIds.has(h.gebiedId)) fouten.push(`hut ${h.id}: onbekend gebied ${h.gebiedId}`);
  if (!h.coord) waarschuwingen.push(`hut ${h.id}: geen coördinaat (niet op de kaart)`);
}
for (const r of routes) for (const g of r.gebiedIds) if (!gebiedIds.has(g)) fouten.push(`route ${r.id}: onbekend gebied ${g}`);
for (const b of bronnen) if (!gebruikt.has(b.id)) waarschuwingen.push(`bron ${b.id} wordt niet gebruikt`);

const telZekerheid = (xs: { zekerheid: string }[]) =>
  xs.reduce<Record<string, number>>((a, x) => ((a[x.zekerheid] = (a[x.zekerheid] ?? 0) + 1), a), {});

console.log(`bronnen ${bronnen.length} · regio's ${regios.length} · gebieden ${gebieden.length} · hutten ${hutten.length} · routes ${routes.length}`);
console.log("zekerheid hutten:", telZekerheid(hutten));
console.log("zekerheid routes:", telZekerheid(routes));
for (const w of waarschuwingen) console.log("  ⚠", w);
for (const f of fouten) console.error("  ✗", f);
if (fouten.length) {
  console.error(`\n${fouten.length} fout(en)`);
  process.exit(1);
}
console.log("\n✓ data in orde");
