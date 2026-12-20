import "./style.css";
import { ICON_SPRITE, ic } from "./icons";
import { renderGebieden, renderGebied } from "./views/gebieden";
import { renderHutten, renderHut } from "./views/hutten";
import { renderRoutes, renderRoute } from "./views/routes";
import { renderMeer } from "./views/meer";

// Hash-router: #/gebieden, #/gebied/<id>, #/kaart?hut=<id>|route=<id>|gebied=<id>, #/hutten, #/hut/<id>, #/routes, #/route/<id>, #/meer
const app = document.getElementById("app")!;
app.innerHTML = `${ICON_SPRITE}
  <main id="scherm" class="screen"></main>
  <section id="kaart" class="hidden"></section>
  <nav class="tabs">
    <a href="#/gebieden" data-tab="gebieden">${ic("mtn")}Gebieden</a>
    <a href="#/kaart" data-tab="kaart">${ic("map")}Kaart</a>
    <a href="#/routes" data-tab="routes">${ic("route")}Routes</a>
    <a href="#/hutten" data-tab="hutten">${ic("fork")}Hutten</a>
    <a href="#/meer" data-tab="meer">${ic("more")}Meer</a>
  </nav>`;
const scherm = document.getElementById("scherm")!;
const kaartEl = document.getElementById("kaart")!;
const scrollPos = new Map<string, number>();
let huidig = "";

async function route() {
  const [pad, query = ""] = location.hash.replace(/^#\/?/, "").split("?");
  const [naam = "gebieden", id] = pad.split("/");
  const params = new URLSearchParams(query);
  scrollPos.set(huidig, scherm.scrollTop);
  huidig = location.hash;
  const tab = { gebied: "gebieden", hut: "hutten", route: "routes" }[naam] ?? naam;
  document.querySelectorAll<HTMLAnchorElement>(".tabs a").forEach((a) => a.classList.toggle("on", a.dataset.tab === tab));

  if (naam === "kaart") {
    scherm.classList.add("hidden");
    kaartEl.classList.remove("hidden");
    const { toonKaart } = await import("./views/kaart"); // MapLibre pas laden als de kaart nodig is
    toonKaart(kaartEl, params);
    return;
  }
  kaartEl.classList.add("hidden");
  scherm.classList.remove("hidden");
  const html =
    naam === "gebied" && id ? renderGebied(id) :
    naam === "hutten" ? renderHutten(params) :
    naam === "hut" && id ? renderHut(id) :
    naam === "routes" ? renderRoutes(params) :
    naam === "route" && id ? renderRoute(id) :
    naam === "meer" ? renderMeer() :
    renderGebieden();
  scherm.innerHTML = html;
  scherm.scrollTop = scrollPos.get(location.hash) ?? 0;
  scherm.dispatchEvent(new CustomEvent("gerenderd"));
}

// knoppen met data-terug gaan in de geschiedenis terug (of naar een vaste plek)
scherm.addEventListener("click", (e) => {
  const t = (e.target as HTMLElement).closest<HTMLElement>("[data-terug]");
  if (!t) return;
  e.preventDefault();
  if (history.length > 1) history.back();
  else location.hash = t.dataset.terug!;
});

// offline-indicator bijwerken in alle schermen
export function onlineStatus() {
  document.querySelectorAll<HTMLElement>("[data-online]").forEach((el) => (el.hidden = navigator.onLine));
}
window.addEventListener("online", onlineStatus);
window.addEventListener("offline", onlineStatus);
scherm.addEventListener("gerenderd", onlineStatus);

window.addEventListener("hashchange", route);
route();
