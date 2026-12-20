import { dataDatum, datumNL, esc } from "./data";
import { ic } from "./icons";

/** offline-label; zichtbaar zodra de telefoon geen netwerk heeft */
export const offlinePill = () =>
  `<span class="pill offline" data-online hidden><span class="d" style="background:var(--orange)"></span>Offline · data van ${datumNL(dataDatum)}</span>`;

export const titel = (t: string, sub = "") =>
  `<h1 class="lt">${esc(t)}</h1><div class="sub">${sub}${offlinePill()}</div>`;

export const terug = (label: string, fallback: string, rechts = "") =>
  `<div class="nav"><button data-terug="${fallback}">${ic("back")}${esc(label)}</button>${rechts}</div>`;

export const kaartKnop = (query: string, label = "Bekijk op kaart") =>
  `<a class="btn p" href="#/kaart?${query}">${ic("map")}${label}</a>`;
