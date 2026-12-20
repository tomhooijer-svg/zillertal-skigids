import { bron, bronLijst, bronnen, config, dataDatum, datumNL, esc, gebieden, hutten, routes } from "../data";
import { ic } from "../icons";
import { titel } from "../ui";

const rij = (k: string, v: string) => `<div class="cell plain"><div class="ct kv"><span class="k">${k}</span><span class="v">${v}</span></div></div>`;
const d = (iso: string) => datumNL(iso, { day: "numeric", month: "long", year: "numeric" });

export function renderMeer() {
  const telling = (["officieel", "meerdere bronnen", "één bron", "onzeker"] as const).map((z) => [z, hutten.filter((h) => h.zekerheid === z).length + routes.filter((r) => r.zekerheid === z).length]);
  const l3 = bron("boz-skibus-l123");
  return `${titel("Meer")}
  <div class="sh">Onze reis</div>
  <div class="group">
    ${rij("Periode", `${d(config.reis.van)} – ${d(config.reis.tot)}`)}
    ${rij("Seizoen", `${datumNL(config.seizoen.van)} – ${d(config.seizoen.tot)}`)}
    ${rij("Verblijf", esc(config.basis.naam))}
  </div>
  <div class="foot">${esc(config.reis.label)}. Data aanpassen in <code>data/config.json</code>.</div>

  <div class="sh">Kornerhof</div>
  <div class="group">
    <div class="text"><b style="font-weight:600">${esc(config.basis.adres)}</b><div class="note" style="margin-top:4px">${esc(config.basis.skibushalte ?? "")}</div></div>
    <a class="cell" href="#/kaart?gebied=hochzillertal-hochfuegen"><div class="tile" style="background:var(--green)">${ic("house")}</div><div class="ct"><b>Op de kaart</b></div><div class="tr">${ic("chev")}</div></a>
    ${l3 ? `<a class="cell" href="${esc(l3.url)}" target="_blank" rel="noopener"><div class="tile" style="background:var(--green)">${ic("bus")}</div><div class="ct"><b>Dienstregeling skibus Linie 3</b><span>PDF, online</span></div><div class="tr">↗</div></a>` : ""}
  </div>
  <div class="foot">Skibussen en Zillertalbahn zijn gratis met de Superskipass (niet de stoomtrein).</div>

  <div class="sh">Superskipass</div>
  <div class="group">
    ${rij("Gebieden", "Mayrhofen/Z3000, Hochzillertal-Hochfügen-Spieljoch, Zillertal Arena, Wildkogel (vanaf 2 dagen)")}
    <a class="cell" href="${esc(bron("zt-superskipass")?.url)}" target="_blank" rel="noopener"><div class="tile" style="background:var(--blue)">${ic("globe")}</div><div class="ct"><b>Prijzen en voorwaarden</b><span>zillertal.at</span></div><div class="tr">↗</div></a>
  </div>

  <div class="sh">Over de gegevens</div>
  <div class="group">
    ${rij("Laatst gecontroleerd", d(dataDatum))}
    ${rij("Gebieden · hutten · routes", `${gebieden.length} · ${hutten.length} · ${routes.length}`)}
    ${rij("Bronnen", String(bronnen.length))}
    ${telling.map(([z, n]) => rij(`Zekerheid: ${z}`, String(n))).join("")}
  </div>
  <div class="foot">Alles is nagezocht en heeft een bron. Waar bronnen elkaar tegenspreken zie je beide waarden (tik op ⓘ). "Onzeker" betekent: niet geverifieerd — check ter plekke. Teksten zijn eigen samenvattingen.</div>

  <div class="sh">Kaart en licenties</div>
  <div class="group">
    <div class="text">Basiskaart: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap-bijdragers</a> (ODbL), tegels van <a href="https://protomaps.com" target="_blank" rel="noopener">Protomaps</a>. Pistes en liften: <a href="https://openskimap.org" target="_blank" rel="noopener">OpenSkiMap</a> (OSM-data). Reistijden berekend met OSRM. Kaartweergave: MapLibre GL JS (BSD).</div>
    <div class="text">De kaart werkt offline. Officiële pistekaarten, webcams en websites zijn links en hebben internet nodig.</div>
  </div>

  <div class="sh">Privacy</div>
  <div class="group"><div class="text">Geen account, geen tracking. Je locatie wordt alleen op het scherm getoond en nergens opgeslagen of verstuurd.</div></div>
  ${bronLijst(["zt-superskipass", "boz-skibus-l123", "zt-skibus", "openskimap", "osrm-auto"], "Belangrijkste bronnen")}`;
}
