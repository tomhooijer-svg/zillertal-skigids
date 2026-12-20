// Alle inhoud komt uit /data (statische JSON). Hier: laden + kleine hulpfuncties voor weergave.
import bronnenJson from "../data/bronnen.json";
import configJson from "../data/config.json";
import regiosJson from "../data/regios.json";
import gebiedenJson from "../data/gebieden.json";
import huttenJson from "../data/hutten.json";
import routesJson from "../data/routes.json";
import type { Bron, Config, Gebied, Getal, Hut, Regio, Route, Zekerheid } from "./schema";

export const bronnen = bronnenJson as Bron[];
export const config = configJson as Config;
export const regios = regiosJson as Regio[];
export const gebieden = gebiedenJson as Gebied[];
export const hutten = huttenJson as Hut[];
export const routes = routesJson as Route[];

const bronMap = new Map(bronnen.map((b) => [b.id, b]));
export const bron = (id: string) => bronMap.get(id);
export const gebied = (id: string) => gebieden.find((g) => g.id === id);
export const THUISBERG = "hochzillertal-hochfuegen";

/** datum van de nieuwste controle, voor de indicator "data van …" */
export const dataDatum = bronnen.map((b) => b.gecontroleerd_op).sort().at(-1)!;
export const datumNL = (iso: string, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" }) =>
  new Date(iso + "T12:00:00").toLocaleDateString("nl-NL", opts);

export const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Nederlandse notatie zonder afhankelijkheid van de locale van het toestel: 90,7 · 2.377 */
export const nl = (n: number) => {
  const [heel, dec] = (Math.round(n * 10) / 10).toString().split(".");
  return heel.replace(/\B(?=(\d{3})+(?!\d))/g, ".") + (dec ? "," + dec : "");
};

/** eerste waarde van een (mogelijk betwist) getal */
export function waarde(g?: Getal): number | undefined {
  if (g === undefined) return undefined;
  return typeof g === "number" ? g : g.opgaven[0]?.waarde;
}
/** getal als tekst; bij meerdere opgaven een uitklapbaar lijstje met alle bronnen */
export function getal(g: Getal | undefined, eenheid = ""): string {
  if (g === undefined) return "–";
  if (typeof g === "number") return `${nl(g)}${eenheid}`;
  const uniek = [...new Set(g.opgaven.map((o) => o.waarde))];
  if (uniek.length === 1 && !g.opmerking) return `${nl(uniek[0])}${eenheid}`;
  const items = g.opgaven
    .map((o) => `<li>${nl(o.waarde)}${eenheid} – <a href="${esc(bron(o.bronId)?.url)}" target="_blank" rel="noopener">${esc(bron(o.bronId)?.titel ?? o.bronId)}</a></li>`)
    .join("");
  return `<details class="betwist"><summary>${uniek.map(nl).join(" / ")}${eenheid}${uniek.length > 1 ? " ⓘ" : ""}</summary><ul>${items}</ul>${g.opmerking ? `<div class="note" style="margin-top:4px">${esc(g.opmerking)}</div>` : ""}</details>`;
}

const ZK: Record<Zekerheid, [string, string]> = {
  officieel: ["z-officieel", "Officieel"],
  "meerdere bronnen": ["z-meerdere", "Meerdere bronnen"],
  "één bron": ["z-een", "Eén bron"],
  onzeker: ["z-onzeker", "Onzeker"],
};
export const zekerheid = (z: Zekerheid, klein = false) =>
  `<span class="pill ${ZK[z][0]}"${klein ? ' style="padding:1px 7px;font-size:11px"' : ""}><span class="d"></span>${ZK[z][1]}</span>`;

/** bronnenlijst als gegroepeerde lijst met klikbare links */
export function bronLijst(ids: string[], titel = "Bronnen"): string {
  const uniek = [...new Set(ids)].map(bron).filter(Boolean) as Bron[];
  if (!uniek.length) return "";
  return `<div class="sh">${titel}</div><div class="group">${uniek
    .map((b) => `<a class="cell plain" href="${esc(b.url)}" target="_blank" rel="noopener"><div class="ct"><b>${esc(b.titel)}</b><span>${esc(b.soort)} · gecontroleerd ${datumNL(b.gecontroleerd_op, { day: "numeric", month: "short", year: "numeric" })}</span></div><div class="tr">↗</div></a>`)
    .join("")}</div>`;
}

export const prijs = (n?: number) => (n ? "€".repeat(n) : "");
export const ZONDER_SKI: Record<string, string> = {
  gondel: "Met gondel", wandelpad: "Te voet", "gondel+wandelpad": "Gondel of te voet", nee: "Alleen op ski's", onbekend: "Onbekend",
};
export const zonderSkiOk = (h: Hut) => h.zonderSki === "gondel" || h.zonderSki === "wandelpad" || h.zonderSki === "gondel+wandelpad";

/** kortste autoreistijd van een gebied vanaf de Kornerhof */
export function reistijd(g: Gebied): number | undefined {
  const t = g.instappunten.map((i) => i.reistijdVanafKornerhof?.ov?.minuten ?? i.reistijdVanafKornerhof?.auto?.minuten).filter((x): x is number => !!x);
  return t.length ? Math.min(...t) : undefined;
}
export const GEBIED_KLEUR: Record<string, string> = {
  "hochzillertal-hochfuegen": "var(--blue)", penken: "var(--orange)", ahorn: "#FFB340", hintertux: "var(--teal)",
  "zillertal-arena": "var(--indigo)", gerlosstein: "#AF52DE", spieljoch: "var(--green)", wildkogel: "#A2845E",
};
/** eerste waarde, Nederlands opgemaakt (90,7 · 2.377) */
export const w = (g?: Getal) => { const v = waarde(g); return v === undefined ? "–" : nl(v); };
