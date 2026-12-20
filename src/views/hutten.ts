import { GEBIED_KLEUR, ZONDER_SKI, bronLijst, esc, nl, gebied, gebieden, hutten, prijs, zekerheid, zonderSkiOk } from "../data";
import { ic } from "../icons";
import { kaartKnop, terug, titel } from "../ui";
import type { Hut } from "../schema";

// filterstatus blijft bewaard tussen bezoeken aan de tab
const f = { ligging: "berg" as "berg" | "dal-piste", zonderSki: false, goedkoop: false, reserveren: false, gebied: "", zoek: "" };

const gefilterd = () =>
  hutten.filter((h) =>
    h.ligging === f.ligging &&
    (!f.zonderSki || zonderSkiOk(h)) &&
    (!f.goedkoop || (h.prijsniveau ?? 9) <= 2) &&
    (!f.reserveren || h.reserveren === "aanbevolen" || h.reserveren === "mogelijk") &&
    (!f.gebied || h.gebiedId === f.gebied) &&
    (!f.zoek || h.naam.toLowerCase().includes(f.zoek.toLowerCase())));

const hutRij = (h: Hut) => `
  <a class="cell" href="#/hut/${h.id}">
    <div class="tile" style="background:${h.zekerheid === "onzeker" ? "var(--gray)" : "var(--orange)"}">${ic("fork")}</div>
    <div class="ct"><b>${esc(h.naam)}</b><span>${h.zekerheid === "onzeker" || h.zekerheid === "één bron" ? zekerheid(h.zekerheid, true) + " " : ""}${esc([h.bij, prijs(h.prijsniveau)].filter(Boolean).join(" · "))}</span></div>
    <div class="tr">${h.hoogte ? `${nl(h.hoogte)} m` : ""}</div>
  </a>`;

function lijst() {
  const per = new Map<string, Hut[]>();
  for (const h of gefilterd()) per.set(h.gebiedId, [...(per.get(h.gebiedId) ?? []), h]);
  if (!per.size) return `<p class="note" style="margin:24px 4px">Geen hutten met deze filters.</p>`;
  return [...per].map(([gid, hs]) => `<div class="sh">${esc(gebied(gid)?.naam)} · ${hs.length}</div><div class="group">${hs.map(hutRij).join("")}</div>`).join("");
}

export function renderHutten(params: URLSearchParams) {
  if (params.has("gebied")) f.gebied = params.get("gebied")!;
  const chip = (k: string, on: boolean, html: string) => `<button class="chip${on ? " on" : ""}" data-f="${k}">${html}</button>`;
  queueMicrotask(koppel);
  return `${titel("Hutten", `${hutten.length} plekken om te eten en drinken`)}
  <label class="search">${ic("mag")}<input id="zoek" type="search" placeholder="Zoeken" value="${esc(f.zoek)}" autocomplete="off"></label>
  <div class="seg"><button data-l="berg" class="${f.ligging === "berg" ? "on" : ""}">Op de berg</button><button data-l="dal-piste" class="${f.ligging === "dal-piste" ? "on" : ""}">Aan de piste in het dal</button></div>
  <div class="chips">
    ${chip("zonderSki", f.zonderSki, `${ic("baby")}Zonder ski's`)}
    ${chip("goedkoop", f.goedkoop, "€–€€")}
    ${chip("reserveren", f.reserveren, "Reserveren")}
  </div>
  <div class="chips">${chip("gebied:", !f.gebied, "Alle gebieden")}${gebieden.map((g) => chip(`gebied:${g.id}`, f.gebied === g.id, esc(g.naam.split(" (")[0]))).join("")}</div>
  <div id="lijst">${lijst()}</div>
  <div class="foot">Prijsniveau is een inschatting; menukaarten zijn niet gecontroleerd. "Zonder ski's" = bereikbaar met gondel of te voet (voor wie met de peuter niet skiet).</div>`;
}

function koppel() {
  const root = document.getElementById("scherm")!;
  const verversen = () => { document.getElementById("lijst")!.innerHTML = lijst(); };
  root.querySelector<HTMLInputElement>("#zoek")?.addEventListener("input", (e) => { f.zoek = (e.target as HTMLInputElement).value; verversen(); });
  root.querySelectorAll<HTMLButtonElement>("[data-l]").forEach((b) => b.addEventListener("click", () => {
    f.ligging = b.dataset.l as typeof f.ligging;
    root.querySelectorAll("[data-l]").forEach((x) => x.classList.toggle("on", x === b));
    verversen();
  }));
  root.querySelectorAll<HTMLButtonElement>("[data-f]").forEach((b) => b.addEventListener("click", () => {
    const k = b.dataset.f!;
    if (k.startsWith("gebied:")) {
      f.gebied = k.slice(7);
      b.parentElement!.querySelectorAll("[data-f]").forEach((x) => x.classList.toggle("on", x === b));
    } else {
      (f as any)[k] = !(f as any)[k];
      b.classList.toggle("on", (f as any)[k]);
    }
    verversen();
  }));
}

const rij = (k: string, v?: string) => (v ? `<div class="cell plain"><div class="ct kv"><span class="k">${k}</span><span class="v">${v}</span></div></div>` : "");

export function renderHut(id: string) {
  const h = hutten.find((x) => x.id === id);
  if (!h) return `${terug("Hutten", "#/hutten")}<p>Onbekende hut.</p>`;
  const zv = h.zekerheidPerVeld ?? {};
  const mark = (veld: string, v?: string) => (v && zv[veld] ? `${esc(v)} ${zekerheid(zv[veld], true)}` : esc(v ?? ""));
  return `${terug("Hutten", "#/hutten")}
  <h1 class="lt small">${esc(h.naam)}</h1>
  <div class="sub">${zekerheid(h.zekerheid)}<span>${esc(gebied(h.gebiedId)?.naam)}</span></div>
  <p style="margin:0 4px 14px;font-size:15px;line-height:1.4">${esc(h.omschrijving)}</p>
  <div class="group">
    ${rij("Ligging", h.ligging === "berg" ? "Op de berg" : "Aan de piste in het dal")}
    ${rij("Hoogte", h.hoogte ? mark("hoogte", `${nl(h.hoogte)} m`) : "")}
    ${rij("Bij", esc(h.bij ?? ""))}
    ${rij("Prijsniveau", h.prijsniveau ? mark("prijsniveau", prijs(h.prijsniveau)) : "")}
    ${rij("Reserveren", h.reserveren ? mark("reserveren", h.reserveren) : "")}
    ${rij("Zonder ski's", h.zonderSki ? mark("zonderSki", ZONDER_SKI[h.zonderSki]) : "")}
    ${rij("Kinderen", mark("kindvriendelijk", h.kindvriendelijk))}
    ${rij("Betalen", esc(h.betalen ?? ""))}
  </div>
  <div class="btns">${h.coord ? kaartKnop(`hut=${h.id}`) : ""}${h.website ? `<a class="btn s" href="${esc(h.website)}" target="_blank" rel="noopener">${ic("globe")}Website</a>` : ""}</div>
  ${h.menuUrl ? `<div class="btns" style="margin-top:10px"><a class="btn s" href="${esc(h.menuUrl)}" target="_blank" rel="noopener">${ic("doc")}Menukaart</a></div>` : ""}
  ${!h.coord ? `<div class="foot">Geen kaartpositie bekend; alleen bij naam genoemd.</div>` : ""}
  ${h.opmerking ? `<div class="sh">Let op</div><div class="group"><div class="text">${esc(h.opmerking)}</div></div>` : ""}
  ${bronLijst(h.bronIds)}`;
}
