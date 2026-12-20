import { bronLijst, esc, gebied, gebieden, getal, nl, routes, zekerheid } from "../data";
import { ic } from "../icons";
import { kaartKnop, terug, titel } from "../ui";
import type { Route, Stap } from "../schema";

const SOORT: Record<Route["soort"], string> = {
  kornerhof: "Vanaf de Kornerhof", tour: "Tochten", dalafdaling: "Dalafdalingen", afdaling: "Iconische afdalingen", pistetip: "Pistetips", "freeride-info": "Freeride",
};
const NIVEAU: Record<Route["niveau"], [string, string]> = {
  blauw: ["var(--piste-blauw)", "Blauw"], rood: ["var(--piste-rood)", "Rood"], zwart: ["#1d1d1f", "Zwart"], skiroute: ["var(--orange)", "Skiroute"], gemengd: ["var(--gray)", "Gemengd"],
};
let filterGebied = "";

export function renderRoutes(params: URLSearchParams) {
  if (params.has("gebied")) filterGebied = params.get("gebied")!;
  const zicht = routes.filter((r) => !filterGebied || r.gebiedIds.includes(filterGebied));
  queueMicrotask(() => document.querySelectorAll<HTMLButtonElement>("[data-rg]").forEach((b) => b.addEventListener("click", () => {
    filterGebied = b.dataset.rg!;
    location.hash = filterGebied ? `#/routes?gebied=${filterGebied}` : "#/routes?gebied=";
  })));
  const groepen = (Object.keys(SOORT) as Route["soort"][]).map((s) => [s, zicht.filter((r) => r.soort === s)] as const).filter(([, rs]) => rs.length);
  return `${titel("Routes", `${routes.length} routes en tips`)}
  <div class="chips"><button class="chip${!filterGebied ? " on" : ""}" data-rg="">Alle</button>${gebieden.filter((g) => routes.some((r) => r.gebiedIds.includes(g.id))).map((g) => `<button class="chip${filterGebied === g.id ? " on" : ""}" data-rg="${g.id}">${esc(g.naam.split(" (")[0])}</button>`).join("")}</div>
  ${groepen.map(([s, rs]) => `<div class="sh">${SOORT[s]}</div><div class="group">${rs.map((r) => `
    <a class="cell" href="#/route/${r.id}">
      <div class="tile" style="background:${NIVEAU[r.niveau][0]}">${ic(s === "pistetip" || s === "afdaling" || s === "dalafdaling" ? "ski" : "route")}</div>
      <div class="ct"><b>${esc(r.naam)}</b><span>${[r.lengteKm && `${getalKort(r.lengteKm)} km`, r.hoogtemeters && `${getalKort(r.hoogtemeters)} hm`, NIVEAU[r.niveau][1]].filter(Boolean).join(" · ")}${r.zekerheid === "onzeker" || r.zekerheid === "één bron" ? " " + zekerheid(r.zekerheid, true) : ""}</span></div>
      <div class="tr">${ic("chev")}</div>
    </a>`).join("")}</div>`).join("")}`;
}
const getalKort = (g: Route["lengteKm"]) => (typeof g === "number" ? g : g ? [...new Set(g.opgaven.map((o) => o.waarde))].map((v) => nl(v)).join("/") : "");

const STAP: Record<Stap["soort"], [string, string]> = {
  lift: ["lift", "var(--blue)"], piste: ["ski", "var(--red)"], skiroute: ["ski", "var(--orange)"], bus: ["bus", "var(--green)"], trein: ["bus", "var(--green)"], lopen: ["walk", "var(--gray)"],
};

export function renderRoute(id: string) {
  const r = routes.find((x) => x.id === id);
  if (!r) return `${terug("Routes", "#/routes")}<p>Onbekende route.</p>`;
  return `${terug("Routes", "#/routes")}
  <h1 class="lt small">${esc(r.naam)}</h1>
  <div class="sub">${[r.lengteKm && `${getal(r.lengteKm, " km")}`, r.hoogtemeters && `${getal(r.hoogtemeters, " hm")}`, NIVEAU[r.niveau][1]].filter(Boolean).join(" · ")} ${zekerheid(r.zekerheid)}</div>
  <div class="note" style="margin:0 4px 6px">${r.gebiedIds.map((g) => esc(gebied(g)?.naam)).join(", ")}${r.start ? ` · ${esc(r.start)}${r.eind ? ` → ${esc(r.eind)}` : ""}` : ""}</div>
  ${r.laatsteTerug ? `<div class="alert">${ic("clock")}<div><b>Terug naar huis</b><br>${esc(r.laatsteTerug)}</div></div>` : ""}
  <p style="margin:12px 4px 0;font-size:15px;line-height:1.4">${esc(r.tips)}</p>
  ${r.besteTijd ? `<p class="note" style="margin:8px 4px 0">${ic("sun", "i")} ${esc(r.besteTijd)}</p>` : ""}
  ${r.stappen.length ? `<div class="sh">Onderweg</div><div class="group">${r.stappen.map((s) => `
    <div class="st"><div class="dot" style="background:${STAP[s.soort][1]}">${ic(STAP[s.soort][0])}</div><div><b>${esc(s.naam)}${s.nummer ? `<span class="num">${esc(s.nummer)}</span>` : ""}</b>${s.opmerking ? `<span>${esc(s.opmerking)}</span>` : ""}</div></div>`).join("")}</div>` : ""}
  ${r.soort !== "freeride-info" ? `<div class="btns">${kaartKnop(`route=${r.id}`)}</div><div class="foot">Op de kaart worden de pistes gemarkeerd op basis van naam en pistenummer (benadering).</div>` : ""}
  ${r.opmerking ? `<div class="sh">Let op</div><div class="group"><div class="text">${esc(r.opmerking)}</div></div>` : ""}
  ${bronLijst(r.bronIds)}`;
}
