// Interactieve pistekaart: offline basiskaart (Protomaps-tegels uit /public/tiles) + OpenSkiMap-pistes/liften
// + hutten + Kornerhof. GPS-positie wordt alleen op het scherm getoond, nooit opgeslagen of verstuurd.
import * as maplibregl from "maplibre-gl";
import type { GeoJSONSource, LngLatBoundsLike, MapGeoJSONFeature } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
maplibregl.setWorkerUrl(workerUrl);
import { layers, namedFlavor } from "@protomaps/basemaps";
import runsUrl from "../../data/geo/runs.geojson?url";
import liftsUrl from "../../data/geo/lifts.geojson?url";
import { ZONDER_SKI, config, esc, nl, gebied, gebieden, hutten, prijs, routes, zekerheid } from "../data";
import { ic } from "../icons";

const BASIS = location.href.replace(/#.*$/, "").replace(/[^/]*$/, "");
const BBOX: LngLatBoundsLike = [[11.68, 47.03], [12.36, 47.37]];
const donker = matchMedia("(prefers-color-scheme: dark)");
const ONZE_NAMEN = new Set(gebieden.map((g) => g.openSkiMapNaam).filter(Boolean));
const NIVEAU: Record<string, string> = { novice: "Blauw (beginners)", easy: "Blauw", intermediate: "Rood", advanced: "Zwart", freeride: "Skiroute / freeride" };
const LIFT: Record<string, string> = { gondola: "Gondel", cable_car: "Kabelbaan", chair_lift: "Stoeltjeslift", "t-bar": "Sleeplift (T-beugel)", "j-bar": "Sleeplift", platter: "Sleeplift (schotel)", drag_lift: "Sleeplift", rope_tow: "Touwlift", magic_carpet: "Lopende band", mixed_lift: "Combi (gondel + stoel)" };

let map: maplibregl.Map | undefined;

// Offline basiskaart: alle tegels zitten in één bestand (tiles/tegels.bin) met een index.
// Het protocol "zt://z/x/y" knipt de juiste tegel eruit; het bestand komt uit de service-worker-cache.
let pakket: Promise<{ bin: ArrayBuffer; index: Record<string, [number, number]> }> | undefined;
const laadPakket = () =>
  (pakket ??= Promise.all([
    fetch(`${BASIS}tiles/tegels.bin`).then((r) => r.arrayBuffer()),
    fetch(`${BASIS}tiles/index.json`).then((r) => r.json()),
  ]).then(([bin, meta]) => ({ bin, index: meta.tegels })).catch((e) => { pakket = undefined; throw e; }));
maplibregl.addProtocol("zt", async (params) => {
  const { bin, index } = await laadPakket();
  const e = index[params.url.slice("zt://".length)];
  return { data: e ? bin.slice(e[0], e[0] + e[1]) : new ArrayBuffer(0) };
});
/** alle [lon, lat]-punten uit een LineString/MultiLineString/Polygon-geometrie */
const punten = (c: any): [number, number][] => (typeof c[0] === "number" ? [c] : c.flatMap(punten));
let root: HTMLElement;
let mijnPlek: maplibregl.Marker | undefined;
let volgId: number | undefined;
let geo: { runs: any; lifts: any } | undefined;
let klaar = false;
let wachtend: URLSearchParams | undefined;

function stijl(): maplibregl.StyleSpecification {
  const thema = donker.matches ? "dark" : "light";
  return {
    version: 8,
    glyphs: `${BASIS}fonts/{fontstack}/{range}.pbf`,
    sprite: `${BASIS}sprites/${thema}`,
    sources: {
      protomaps: { type: "vector", tiles: ["zt://{z}/{x}/{y}"], minzoom: 8, maxzoom: 14, bounds: [11.68, 47.03, 12.36, 47.37],
        attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a> · <a href="https://protomaps.com" target="_blank">Protomaps</a>' },
    },
    layers: layers("protomaps", namedFlavor(thema), { lang: "de" }),
  };
}

async function laadGeo() {
  if (geo) return geo;
  const [runs, lifts] = await Promise.all([fetch(runsUrl).then((r) => r.json()), fetch(liftsUrl).then((r) => r.json())]);
  // vooraf berekenen: hoort de piste bij een Superskipass-gebied, en welke kleurklasse
  for (const f of runs.features) {
    const p = f.properties;
    p.ons = (p.gebieden ?? []).some((g: any) => ONZE_NAMEN.has(g.naam));
    p.gebiedNaam = p.gebieden?.[0]?.naam ?? "";
    p.klasse = p.gebruik?.includes("sled") && !p.gebruik.includes("downhill") ? "rodel"
      : p.moeilijkheid === "freeride" || p.grooming === "backcountry" ? "route"
      : p.moeilijkheid === "advanced" ? "zwart" : p.moeilijkheid === "intermediate" ? "rood"
      : p.moeilijkheid ? "blauw" : "onbekend";
  }
  for (const f of lifts.features) {
    const p = f.properties;
    p.ons = (p.gebieden ?? []).some((g: any) => ONZE_NAMEN.has(g.naam));
    p.gebiedNaam = p.gebieden?.[0]?.naam ?? "";
  }
  return (geo = { runs, lifts });
}

const huttenGeo = () => ({
  type: "FeatureCollection" as const,
  features: hutten.filter((h) => h.coord).map((h) => ({ type: "Feature" as const, geometry: { type: "Point" as const, coordinates: h.coord! },
    properties: { id: h.id, naam: h.naam, onzeker: h.zekerheid === "onzeker" } })),
});

async function lagen() {
  const m = map!;
  const { runs, lifts } = await laadGeo();
  const zwart = donker.matches ? "#F2F2F7" : "#111";
  m.addSource("runs", { type: "geojson", data: runs, attribution: '<a href="https://openskimap.org" target="_blank">OpenSkiMap</a>' });
  m.addSource("lifts", { type: "geojson", data: lifts });
  m.addSource("hutten", { type: "geojson", data: huttenGeo() });
  m.addSource("accent", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
  const kleur: any = ["match", ["get", "klasse"], "blauw", "#1E6FE8", "rood", "#E5322D", "zwart", zwart, "route", "#FF9500", "rodel", "#AF52DE", "#8E8E93"];
  m.addLayer({ id: "accent-glow", type: "line", source: "accent", paint: { "line-color": "#FFD60A", "line-width": ["interpolate", ["linear"], ["zoom"], 10, 8, 15, 16], "line-opacity": 0.75, "line-blur": 2 }, layout: { "line-cap": "round", "line-join": "round" } });
  m.addLayer({ id: "runs", type: "line", source: "runs", layout: { "line-cap": "round", "line-join": "round" },
    paint: { "line-color": kleur, "line-width": ["interpolate", ["linear"], ["zoom"], 10, 1.2, 13, 2.6, 16, 5], "line-opacity": ["case", ["get", "ons"], 0.95, 0.35],
      "line-dasharray": ["case", ["in", ["get", "klasse"], ["literal", ["route", "rodel"]]], ["literal", [2, 1.5]], ["literal", [1, 0]]] } });
  m.addLayer({ id: "runs-hit", type: "line", source: "runs", paint: { "line-width": 18, "line-opacity": 0 } });
  m.addLayer({ id: "runs-ref", type: "symbol", source: "runs", minzoom: 13, filter: ["has", "ref"],
    layout: { "symbol-placement": "line", "text-field": ["get", "ref"], "text-font": ["Noto Sans Medium"], "text-size": 11, "symbol-spacing": 250 },
    paint: { "text-color": "#fff", "text-halo-color": kleur, "text-halo-width": 2.5 } });
  m.addLayer({ id: "lifts", type: "line", source: "lifts",
    paint: { "line-color": donker.matches ? "#E5E5EA" : "#3A3A3C", "line-width": ["interpolate", ["linear"], ["zoom"], 10, 1, 15, 2.2], "line-opacity": ["case", ["get", "ons"], 0.9, 0.35] } });
  m.addLayer({ id: "lifts-hit", type: "line", source: "lifts", paint: { "line-width": 18, "line-opacity": 0 } });
  m.addLayer({ id: "lifts-naam", type: "symbol", source: "lifts", minzoom: 12.5,
    layout: { "symbol-placement": "line-center", "text-field": ["get", "naam"], "text-font": ["Noto Sans Medium"], "text-size": 11, "text-offset": [0, -0.8] },
    paint: { "text-color": donker.matches ? "#fff" : "#1d1d1f", "text-halo-color": donker.matches ? "#000" : "#fff", "text-halo-width": 1.5 } });
  m.addLayer({ id: "hutten", type: "circle", source: "hutten",
    paint: { "circle-radius": ["interpolate", ["linear"], ["zoom"], 9, 3.5, 13, 8, 16, 11], "circle-color": ["case", ["get", "onzeker"], "#8E8E93", "#FF9500"],
      "circle-stroke-color": "#fff", "circle-stroke-width": ["interpolate", ["linear"], ["zoom"], 9, 1, 13, 2.5] } });
  m.addLayer({ id: "hutten-naam", type: "symbol", source: "hutten", minzoom: 12.2,
    layout: { "text-field": ["get", "naam"], "text-font": ["Noto Sans Medium"], "text-size": 12, "text-offset": [0, 1.3], "text-anchor": "top", "text-optional": true },
    paint: { "text-color": donker.matches ? "#FFB340" : "#A35200", "text-halo-color": donker.matches ? "#000" : "#fff", "text-halo-width": 1.6 } });

  for (const laag of ["hutten", "runs-hit", "lifts-hit"]) {
    m.on("click", laag, (e: maplibregl.MapLayerMouseEvent) => { if (e.features?.[0]) toonSheet(laag, e.features[0], e.lngLat); });
    m.on("mouseenter", laag, () => (m.getCanvas().style.cursor = "pointer"));
    m.on("mouseleave", laag, () => (m.getCanvas().style.cursor = ""));
  }
  m.on("click", (e: maplibregl.MapMouseEvent) => {
    if (!m.queryRenderedFeatures(e.point, { layers: ["hutten", "runs-hit", "lifts-hit"] }).length) sluitSheet();
  });
}

function toonSheet(laag: string, f: MapGeoJSONFeature, lngLat?: maplibregl.LngLat) {
  const sheet = root.querySelector<HTMLElement>(".sheet")!;
  const p = f.properties as any;
  const osm = (() => { try { return JSON.parse(p.osm ?? "null"); } catch { return p.osm; } })();
  const osmLink = typeof osm === "string" ? osm : Array.isArray(osm) ? osm[0] : undefined;
  let html = "";
  if (laag === "hutten") {
    const h = hutten.find((x) => x.id === p.id)!;
    html = `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><h3>${esc(h.naam)}</h3>${zekerheid(h.zekerheid)}</div>
      <div class="note" style="font-size:15px;margin-top:2px">${esc([h.bij, gebied(h.gebiedId)?.naam].filter(Boolean).join(" · "))}</div>
      <div class="facts"><div>Hoogte<b>${h.hoogte ? `${nl(h.hoogte)} m` : "–"}</b></div><div>Prijs<b>${prijs(h.prijsniveau) || "–"}</b></div><div>Zonder ski's<b>${h.zonderSki ? ZONDER_SKI[h.zonderSki] : "–"}</b></div></div>
      <div class="btns"><a class="btn p" href="#/hut/${h.id}">${ic("info")}Details</a>${h.website ? `<a class="btn s" href="${esc(h.website)}" target="_blank" rel="noopener">${ic("globe")}Website</a>` : ""}</div>`;
  } else if (laag === "runs-hit") {
    html = `<h3>${esc(p.naam || "Piste zonder naam")}${p.ref ? ` <span class="num" style="font-size:13px">${esc(p.ref)}</span>` : ""}</h3>
      <div class="note" style="font-size:15px;margin-top:2px">${esc(p.gebiedNaam)}</div>
      <div class="facts"><div>Niveau<b>${p.klasse === "rodel" ? "Rodelbaan" : NIVEAU[p.moeilijkheid] ?? "Onbekend"}</b></div><div>Preparatie<b>${p.grooming === "backcountry" ? "Niet" : p.grooming ? "Ja" : "–"}</b></div>${p.hoogteBoven ? `<div>Hoogte<b>${Math.round(p.hoogteBoven)}→${Math.round(p.hoogteOnder)} m</b></div>` : ""}</div>
      <div class="note">Uit OpenStreetMap via OpenSkiMap. Kleur en nummer kunnen afwijken van de officiële pistekaart.${osmLink ? ` <a href="${esc(osmLink)}" target="_blank" rel="noopener">OSM ↗</a>` : ""}</div>`;
  } else {
    html = `<h3>${esc(p.naam || "Lift")}</h3>
      <div class="note" style="font-size:15px;margin-top:2px">${esc(p.gebiedNaam)}</div>
      <div class="facts"><div>Type<b>${LIFT[p.type] ?? esc(p.type)}</b></div>${p.capaciteit ? `<div>Pers./uur<b>${nl(Number(p.capaciteit))}</b></div>` : ""}${p.duur ? `<div>Ritduur<b>${Math.round(p.duur / 60)} min</b></div>` : ""}</div>
      <div class="note">Uit OpenStreetMap via OpenSkiMap.${osmLink ? ` <a href="${esc(osmLink)}" target="_blank" rel="noopener">OSM ↗</a>` : ""}</div>`;
  }
  sheet.innerHTML = `<div class="grab"></div>${html}`;
  sheet.classList.remove("hidden");
  if (laag === "hutten" && lngLat) map!.easeTo({ center: lngLat, offset: [0, -110] });
}
const sluitSheet = () => root.querySelector(".sheet")?.classList.add("hidden");

function kornerhofMarker() {
  const el = document.createElement("div");
  el.className = "kornerhof-pin";
  el.innerHTML = ic("house");
  el.title = config.basis.naam;
  el.addEventListener("click", (e) => {
    e.stopPropagation();
    const sheet = root.querySelector<HTMLElement>(".sheet")!;
    sheet.innerHTML = `<div class="grab"></div><h3>${esc(config.basis.naam)}</h3><div class="note" style="font-size:15px;margin-top:2px">${esc(config.basis.adres)}</div>
      <div class="text" style="padding:12px 0 0">${esc(config.basis.skibushalte ?? "")}</div>
      <div class="btns"><a class="btn s" href="#/gebied/hochzillertal-hochfuegen">${ic("mtn")}Thuisberg</a><a class="btn s" href="#/gebieden">${ic("car")}Reistijden</a></div>`;
    sheet.classList.remove("hidden");
  });
  new maplibregl.Marker({ element: el }).setLngLat(config.basis.coord).addTo(map!);
}

function waarBenIk(knop: HTMLButtonElement) {
  if (volgId !== undefined) {
    navigator.geolocation.clearWatch(volgId);
    volgId = undefined;
    mijnPlek?.remove();
    mijnPlek = undefined;
    knop.classList.remove("on");
    return;
  }
  if (!("geolocation" in navigator)) return alert("Locatie is niet beschikbaar op dit apparaat.");
  knop.classList.add("on");
  let eerste = true;
  volgId = navigator.geolocation.watchPosition(
    (pos) => {
      const ll: [number, number] = [pos.coords.longitude, pos.coords.latitude];
      if (!mijnPlek) { const el = document.createElement("div"); el.className = "me-dot"; mijnPlek = new maplibregl.Marker({ element: el }).setLngLat(ll).addTo(map!); }
      else mijnPlek.setLngLat(ll);
      if (eerste) { map!.easeTo({ center: ll, zoom: Math.max(map!.getZoom(), 14) }); eerste = false; }
    },
    (err) => { knop.classList.remove("on"); volgId = undefined; alert(err.code === 1 ? "Geef de app toegang tot je locatie in Instellingen › Privacy › Locatievoorzieningen." : "Locatie niet gevonden. Probeer het buiten opnieuw."); },
    { enableHighAccuracy: true, maximumAge: 10_000, timeout: 20_000 },
  );
}

/** grenzen van een gebied: instappunten + hutten (+ pistes als de OpenSkiMap-naam uniek is) */
function gebiedGrenzen(id: string): LngLatBoundsLike | undefined {
  const g = gebied(id);
  if (!g) return;
  const pts: [number, number][] = [...g.instappunten.flatMap((i) => (i.coord ? [i.coord] : [])), ...hutten.filter((h) => h.gebiedId === id && h.coord).map((h) => h.coord!)];
  const uniek = gebieden.filter((x) => x.openSkiMapNaam === g.openSkiMapNaam).length === 1;
  if (uniek && geo) for (const f of geo.runs.features) if (f.properties.gebiedNaam === g.openSkiMapNaam) pts.push(...punten(f.geometry.coordinates));
  if (!pts.length) return;
  const lons = pts.map((p) => p[0]), lats = pts.map((p) => p[1]);
  return [[Math.min(...lons), Math.min(...lats)], [Math.max(...lons), Math.max(...lats)]];
}

/** route markeren: pistes/liften uit de stappen zoeken op nummer of naam binnen de gebieden van de route */
function markeerRoute(id: string) {
  const r = routes.find((x) => x.id === id);
  const bron = map!.getSource("accent") as GeoJSONSource;
  if (!r || !geo) return bron.setData({ type: "FeatureCollection", features: [] });
  const namen = new Set(r.gebiedIds.map((g) => gebied(g)?.openSkiMapNaam));
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9äöüß]/g, "");
  const features: any[] = [];
  for (const s of r.stappen) {
    const lijst = s.soort === "lift" ? geo.lifts.features : s.soort === "piste" || s.soort === "skiroute" ? geo.runs.features : [];
    for (const f of lijst) {
      const p = f.properties;
      if (!namen.has(p.gebiedNaam)) continue;
      if ((s.nummer && p.ref && norm(String(p.ref)) === norm(s.nummer)) || (p.naam && norm(p.naam) === norm(s.naam))) features.push(f);
    }
  }
  bron.setData({ type: "FeatureCollection", features });
  if (features.length) {
    const pts = features.flatMap((f) => punten(f.geometry.coordinates));
    const lons = pts.map((p: number[]) => p[0]), lats = pts.map((p: number[]) => p[1]);
    map!.fitBounds([[Math.min(...lons), Math.min(...lats)], [Math.max(...lons), Math.max(...lats)]], { padding: 60, maxZoom: 15 });
  }
  const sheet = root.querySelector<HTMLElement>(".sheet")!;
  sheet.innerHTML = `<div class="grab"></div><h3>${esc(r.naam)}</h3>
    <div class="note" style="margin-top:4px">${features.length ? `${features.length} piste- en liftdelen gemarkeerd (op naam/nummer; benadering).` : "Kon de pistes van deze route niet op de kaart terugvinden."}</div>
    <div class="btns"><a class="btn s" href="#/route/${r.id}">${ic("route")}Stappen</a></div>`;
  sheet.classList.remove("hidden");
}

function toepassen(params: URLSearchParams) {
  const m = map!;
  sluitSheet();
  if (m.getSource("accent")) (m.getSource("accent") as GeoJSONSource).setData({ type: "FeatureCollection", features: [] });
  const hutId = params.get("hut"), routeId = params.get("route"), gebiedId = params.get("gebied");
  if (hutId) {
    const h = hutten.find((x) => x.id === hutId);
    if (h?.coord) {
      m.jumpTo({ center: h.coord, zoom: 14.5 });
      const f = m.querySourceFeatures("hutten").find((x: { properties: any }) => x.properties.id === hutId);
      toonSheet("hutten", (f ?? { properties: { id: hutId } }) as MapGeoJSONFeature, new maplibregl.LngLat(...h.coord));
    }
  } else if (routeId) markeerRoute(routeId);
  else if (gebiedId) {
    const b = gebiedGrenzen(gebiedId);
    if (b) m.fitBounds(b, { padding: 50, maxZoom: 14, duration: 0 });
    (root.querySelector("select") as HTMLSelectElement).value = gebiedId;
  }
}

export function toonKaart(el: HTMLElement, params: URLSearchParams) {
  root = el;
  if (map) {
    map.resize();
    if (klaar) toepassen(params); else wachtend = params;
    return;
  }
  el.innerHTML = `<div class="ml"></div>
    <div class="float mtop">${ic("mtn")}<select aria-label="Ga naar gebied"><option value="">Heel Zillertal</option>${gebieden.map((g) => `<option value="${g.id}">${esc(g.naam)}</option>`).join("")}</select></div>
    <div class="float ctl"><button data-a="gps" aria-label="Waar ben ik?">${ic("loc")}</button><button data-a="thuis" aria-label="Naar de Kornerhof">${ic("house")}</button><button data-a="hutten" class="on" aria-label="Hutten tonen">${ic("fork")}</button></div>
    <div class="float legend"><span><i style="background:#1E6FE8"></i>blauw</span><span><i style="background:#E5322D"></i>rood</span><span><i style="background:var(--piste-zwart)"></i>zwart</span><span><i style="background:#FF9500"></i>skiroute</span><span><i style="background:#AF52DE"></i>rodel</span></div>
    <div class="sheet hidden"></div>`;
  map = new maplibregl.Map({
    container: el.querySelector<HTMLElement>(".ml")!,
    style: stijl(),
    bounds: BBOX,
    maxBounds: [[11.45, 46.95], [12.6, 47.45]],
    minZoom: 8.5,
    maxZoom: 17,
    attributionControl: { compact: true },
    pitchWithRotate: false,
    dragRotate: false,
  });
  map.touchZoomRotate.disableRotation();
  map.addControl(new maplibregl.ScaleControl({ unit: "metric" }), "bottom-right");
  map.on("load", async () => {
    await lagen();
    kornerhofMarker();
    klaar = true;
    toepassen(wachtend ?? params);
  });
  donker.addEventListener("change", () => location.reload());
  el.querySelector("select")!.addEventListener("change", (e) => {
    const id = (e.target as HTMLSelectElement).value;
    if (!id) return map!.fitBounds(BBOX, { padding: 10 });
    const b = gebiedGrenzen(id);
    if (b) map!.fitBounds(b, { padding: 50, maxZoom: 14 });
  });
  el.querySelector<HTMLButtonElement>("[data-a=gps]")!.addEventListener("click", (e) => waarBenIk(e.currentTarget as HTMLButtonElement));
  el.querySelector("[data-a=thuis]")!.addEventListener("click", () => map!.flyTo({ center: config.basis.coord, zoom: 13.5 }));
  el.querySelector<HTMLButtonElement>("[data-a=hutten]")!.addEventListener("click", (e) => {
    const b = e.currentTarget as HTMLButtonElement;
    const aan = !b.classList.toggle("on") ? "none" : "visible";
    for (const l of ["hutten", "hutten-naam"]) map!.setLayoutProperty(l, "visibility", aan);
  });
}
