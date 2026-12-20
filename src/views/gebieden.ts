import { w, THUISBERG, GEBIED_KLEUR, bronLijst, config, esc, gebied, gebieden, getal, hutten, regios, reistijd, routes, waarde, zekerheid } from "../data";
import { ic } from "../icons";
import { kaartKnop, terug, titel } from "../ui";
import type { Gebied } from "../schema";

const regioNaam = (id: string) => regios.find((r) => r.id === id)?.naam ?? "";

function hellingBalk(g: Gebied) {
  const p = g.pisteKm;
  const d = [[waarde(p?.blauw), "#64A8FF"], [waarde(p?.rood), "#FF6B6B"], [waarde(p?.zwart), "#1d1d1f"], [waarde(p?.skiroute), "#FFB340"]].filter(([v]) => v) as [number, string][];
  return d.length ? `<div class="slopes">${d.map(([v, c]) => `<i style="flex:${v};background:${c}"></i>`).join("")}</div>` : "";
}

export function renderGebieden() {
  const t = gebied(THUISBERG)!;
  const kh = t.instappunten[0]?.reistijdVanafKornerhof;
  const rest = gebieden.filter((g) => g.id !== THUISBERG).sort((a, b) => (reistijd(a) ?? 999) - (reistijd(b) ?? 999));
  return `${titel("Gebieden", `vanaf ${esc(config.basis.naam)}`)}
  <a class="hero" href="#/gebied/${t.id}">
    <div class="eyebrow">Thuisberg</div>
    <h2>${esc(t.naam)}</h2>
    <div class="meta">${w(t.hoogte?.min)} – ${w(t.hoogte?.max)} m · laatste dalrit 16:00</div>
    <div class="stats"><div><b>${w(t.pisteKm?.totaal)}</b><span>km piste</span></div><div><b>${w(t.liften)}</b><span>liften</span></div><div><b>${kh?.ov?.minuten} min</b><span>naar de gondel</span></div></div>
    <div class="trip"><span>${ic("bus")}Linie 3</span><span>${ic("car")}${kh?.auto?.minuten} min</span><span>${ic("walk")}${kh?.lopen?.minuten} min</span></div>
    ${hellingBalk(t)}
  </a>
  <div class="sh">Alle gebieden</div>
  <div class="group">${rest.map((g) => `
    <a class="cell" href="#/gebied/${g.id}">
      <div class="tile" style="background:${GEBIED_KLEUR[g.id] ?? "var(--gray)"}">${ic("mtn")}</div>
      <div class="ct"><b>${esc(g.naam)}</b><span>${waarde(g.pisteKm?.totaal) ? `${w(g.pisteKm?.totaal)} km · ` : ""}${esc(regioNaam(g.regioId))}</span></div>
      <div class="tr">${reistijd(g) ? `${reistijd(g)} min` : ""}${ic("chev")}</div>
    </a>`).join("")}</div>
  <div class="foot">Reistijd met de auto vanaf de Kornerhof (berekend, zonder sneeuw of verkeer). Thuisberg: met de skibus.</div>`;
}

const rij = (k: string, v: string) => `<div class="cell plain"><div class="ct kv"><span class="k">${k}</span><span class="v">${v}</span></div></div>`;
const tekst = (kop: string, s?: string) => (s ? `<div class="sh">${kop}</div><div class="group"><div class="text">${esc(s)}</div></div>` : "");

export function renderGebied(id: string) {
  const g = gebied(id);
  if (!g) return `${terug("Gebieden", "#/gebieden")}<p>Onbekend gebied.</p>`;
  const r = regios.find((x) => x.id === g.regioId);
  const nHutten = hutten.filter((h) => h.gebiedId === id).length;
  const nRoutes = routes.filter((x) => x.gebiedIds.includes(id)).length;
  const links = [
    g.pistekaartPdf && [`doc`, "Officiële pistekaart (PDF)", g.pistekaartPdf],
    g.interactieveKaart && [`map`, "Interactieve pistekaart", g.interactieveKaart],
    ...g.webcams.map((w, i) => [`cam`, `Webcams${g.webcams.length > 1 ? ` ${i + 1}` : ""}`, w]),
  ].filter(Boolean) as [string, string, string][];
  return `${terug("Gebieden", "#/gebieden")}
  <h1 class="lt small">${esc(g.naam)}</h1>
  <div class="sub">${zekerheid(g.zekerheid)}${r && r.zekerheid !== "officieel" ? zekerheid(r.zekerheid) : ""}</div>
  <p style="margin:0 4px 14px;font-size:15px;line-height:1.4">${esc(g.kort)}</p>
  <div class="group">
    ${rij("Laagste punt", getal(g.hoogte?.min, " m"))}
    ${rij("Hoogste punt", getal(g.hoogte?.max, " m"))}
    ${rij("Pistekilometers", getal(g.pisteKm?.totaal, " km"))}
    ${g.pisteKm?.blauw ? rij("Blauw", getal(g.pisteKm.blauw, " km")) : ""}
    ${g.pisteKm?.rood ? rij("Rood", getal(g.pisteKm.rood, " km")) : ""}
    ${g.pisteKm?.zwart ? rij("Zwart", getal(g.pisteKm.zwart, " km")) : ""}
    ${g.pisteKm?.skiroute ? rij("Skiroutes", getal(g.pisteKm.skiroute, " km")) : ""}
    ${rij("Liften", getal(g.liften))}
    ${g.seizoen ? rij("Seizoen", `${new Date(g.seizoen.van).toLocaleDateString("nl-NL", { day: "numeric", month: "short" })} – ${new Date(g.seizoen.tot).toLocaleDateString("nl-NL", { day: "numeric", month: "short" })}`) : ""}
  </div>
  ${hellingBalk(g) ? `<div style="margin:10px 4px 0">${hellingBalk(g)}</div>` : ""}
  <div class="btns">${kaartKnop(`gebied=${g.id}`)}<a class="btn s" href="#/hutten?gebied=${g.id}">${ic("fork")}${nHutten} hutten</a></div>
  ${nRoutes ? `<div class="btns" style="margin-top:10px"><a class="btn s" href="#/routes?gebied=${g.id}">${ic("route")}${nRoutes} routes</a></div>` : ""}
  ${tekst("Openingstijden", g.openingstijden)}
  <div class="sh">Instappunten · reistijd vanaf Kornerhof</div>
  <div class="group">${g.instappunten.map((i) => {
    const rt = i.reistijdVanafKornerhof;
    const t = [rt?.ov && `${ic("bus")} ${rt.ov.minuten} min`, rt?.auto && `${ic("car")} ${rt.auto.minuten} min`, rt?.lopen && `${ic("walk")} ${rt.lopen.minuten} min`].filter(Boolean).join(" &nbsp; ");
    return `<div class="text"><b style="font-weight:600">${esc(i.naam)}</b>
      ${t ? `<div class="trip" style="color:var(--blue);margin:6px 0">${t}</div>` : ""}
      ${i.lift ? `<div class="note">Lift: ${esc(i.lift)}</div>` : ""}
      ${i.parkeren ? `<div class="note">Parkeren: ${esc(i.parkeren)}</div>` : ""}
      ${i.skibushalte ? `<div class="note">Skibus: ${esc(i.skibushalte)}</div>` : ""}
      ${rt?.ov?.toelichting ? `<div class="note">${esc(rt.ov.toelichting)}</div>` : ""}
      ${i.opmerking ? `<div class="note" style="margin-top:4px">${esc(i.opmerking)}</div>` : ""}</div>`;
  }).join("")}</div>
  ${tekst("Verbindingen", g.verbindingen)}
  ${tekst("Dalafdaling", g.dalafdaling)}
  ${tekst("Kinderen", g.kinderen)}
  ${tekst("Snowpark", g.snowpark)}
  ${links.length ? `<div class="sh">Links</div><div class="group">${links.map(([i, t, u]) => `<a class="cell" href="${esc(u)}" target="_blank" rel="noopener"><div class="tile" style="background:var(--gray)">${ic(i)}</div><div class="ct"><b>${t}</b></div><div class="tr">↗</div></a>`).join("")}</div>
  <div class="foot">Officiële kaarten en webcams openen online.</div>` : ""}
  ${tekst("Let op", [g.opmerking, r?.opmerking && r.zekerheid !== "officieel" ? r.opmerking : ""].filter(Boolean).join(" "))}
  ${bronLijst([...g.bronIds, ...g.instappunten.flatMap((i) => [...i.bronIds, ...Object.values(i.reistijdVanafKornerhof ?? {}).map((x) => x!.bronId)]), ...(r?.bronIds ?? [])])}`;
}
