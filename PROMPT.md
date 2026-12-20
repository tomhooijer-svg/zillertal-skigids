# Bouwprompt — "Zillertal Skigids" (werktitel)

> Specificatie van Tom (december 2026). Onderaan: de beslissingen uit fase 0.

## 1. Rol en doel

Persoonlijke, mobile-first webapp (PWA) die alle skigebieden van het Zillertal bundelt waar de **Zillertaler Superskipass** geldt. Gebruik op de telefoon, vaak met slecht bereik: **snel, offline bruikbaar en eerlijk over wat wel en niet geverifieerd is**. Taal: Nederlands (Duitse eigennamen blijven Duits).

## 2. Wie en waar

- Tom, partner en zoon (peuter, ~2 jaar in 2027). Goede skiërs, met kind/oppas-logistiek.
- **Uitvalsbasis: Kornerhof, Kornerweg 1, 6272 Kaltenbach** (ca. 47.2961, 11.8659 — verifiëren). Volgens accommodatiesites ca. 50 m van een skibushalte en ca. 1,2 km van de liften; dichtstbijzijnde halte en lijn verifiëren.
- Dichtstbijzijnde instap: dalstation Hochzillertal in Kaltenbach.
- Reisperiode: voorjaarsvakantie 2027, configureerbaar.

## 3. Onderzoeksregels

1. Niets verzinnen; elk item heeft een bron.
2. Elk item: `bron`, `gecontroleerd_op`, `zekerheid` (`officieel` | `meerdere bronnen` | `één bron` | `onzeker`); `onzeker` zichtbaar in de UI.
3. Voorkeur officiële bronnen (zillertal.at, mayrhofen.at, zillertalarena.com, hintertuxergletscher.at, hochfuegenski.com, hochzillertal.com, spieljoch, tux.at), daarna skiresort.info / bergfex.
4. Tegenstrijdigheden noteren in `opmerking` (bijv. lengte Schwarze Pfanne 6/7/12 km).
5. Cijfers voor winter 2026/27.
6. Auteursrecht: geen letterlijke kopieën; eigen korte samenvattingen + link. Pistekaart-PDF's: linken, alleen lokaal cachen. App wordt niet publiek gepubliceerd.
7. `RESEARCH.md`: gevonden, bronnen, onzeker, niet gevonden.

## 4. Gebieden

Superskipass: vier regio's, ca. 546 km piste, ca. 180 liften, incl. Hintertuxer Gletscher. Seizoen ca. 4-12-2026 t/m 11-4-2027 (gletsjer langer).

| Regio | Deelgebieden | Startnotities |
|---|---|---|
| Hochzillertal – Hochfügen – Spieljoch (thuisberg) | Hochzillertal/Kaltenbach, Hochfügen, Spieljoch (apart, per bus) | Dalafdalingen naar Kaltenbach (Stephan-Eberharter-Goldpiste) en Aschau (~11 km, deels skiroute, bus terug). Freeride Hochfügen. |
| Mayrhofen – Mountopolis | Penken, Horberg, Ahorn; via 150er Tux naar Finkenberg/Rastkogel/Eggalm | Harakiri (78%). Geen dalafdaling Penken→Mayrhofen. Ahorn alleen via dal. |
| Ski- & Gletscherwelt Zillertal 3000 | Hintertux + Eggalm, Rastkogel, Finkenberg, Penken, Ahorn | Eggalm↔Hintertux per skibus. Gefrorene Wand 3.250 m. |
| Zillertal Arena | Zell, Gerlosstein, Gerlos, Königsleiten, Hochkrimml | ~150 km. Arena-Tour. |
| Extra | Ski Arena Wildkogel | Geldig vanaf 2 dagen? Verifiëren → bonusgebied. |

Per (deel)gebied: hoogte, pistekm per kleur, liften, openingstijden 2026/27, instappunten (parkeren, skibushalte), reistijd vanaf Kornerhof (auto + OV), pistekaart (PDF + interactief), webcams, kinderland/opvang, snowpark.

## 5. Routes

Per route: start/eind, liften in volgorde, pistenummers, lengte, hoogtemeters, niveau, beste tijdstip, "laatste lift terug", bronnen. Kandidaten: Gletscherrunde (Z3000), Arena-Tour 1/2, Höhenfresser Tour, XXL-Tour, Fun + Action Tour, Vertical Meter Challenge, pistetips Hochzillertal/Hochfügen (Krössbichl 6, Marchkopf 13, Neuhütten 3, Obitraudi 4, Skiroute Aschau), Harakiri, Schwarze Pfanne, dalafdaling Zell. Freeride Hochfügen alleen informatief met lawinewaarschuwing, geen off-piste GPS-lijnen. Eigen "Kornerhof-route" per dag.

## 6. Hutten

Alleen hutten op ski's bereikbaar. Per hut: naam, gebied, hoogte, piste/lift, eigen omschrijving, prijs €–€€€€, reserveren, kindvriendelijk, betalen, menu-link, bron.

## 7. Functies

MVP (fase 1–2): 1 gebiedenoverzicht; 2 interactieve pistekaart (OpenSkiMap/OSM, ODbL-attributie, hutten, knop officiële PDF); 3 routes; 4 hutten met filters; 5 offline (service worker, indicator "offline — data van [datum]"); 6 "Waar ben ik?" (lokaal GPS).

Fase 3 (kiezen): 7 dagkiezer (Open-Meteo); 8 zon-op-de-piste; 9 terug-naar-huis-bewaker; 10 lawinebericht (avalanche.report CAAMLv6); 11 familie-modus; 12 mijn dag + Skiline-link; 13 skibus en Zillertalbahn; 14 noodinfo (140/112, FIS-regels); 15 events.

## 8. Techniek

Vite + TypeScript, MapLibre GL JS, gratis basiskaart zonder bulk-download-verbod, alle inhoud als statische JSON in `/data`, `scripts/fetch-openskimap.ts`, live data client-side met cache-fallback, mobile-first, grote aanraakvlakken, hoog contrast, donkere modus. Deploy GitHub Pages/Netlify.

## 9. Fases

0 plan → 1 onderzoek (Hochzillertal–Hochfügen, Z3000/Mayrhofen, Arena, Spieljoch; samenvatting na elk gebied) → 2 MVP → 3 extra's na keuze → 4 controle.

## 10. Acceptatiecriteria

Elk feit klikbare bron · werkt offline na één keer openen · Kornerhof vast punt + reistijden · geen letterlijke kopieën · installeerbare PWA, bruikbaar op 375 px · README (lokaal draaien, data updaten, bronnen en licenties).

---

## Beslissingen fase 0 (20-12-2026)

- **Reisperiode**: voorjaarsvakantie regio Noord 2027 (datums in `data/config.json`).
- **Telefoons**: iPhones → PWA moet op het beginscherm; offline-data compact houden.
- **Hosting**: GitHub (repo aangemaakt door Claude, privé).
- **Peuter**: gaat soms mee de berg op maar skiet niet; meestal beneden bij een oppas. → Hutten markeren als "bereikbaar zonder ski's" (gondel/wandelen) en kindvriendelijk, geen zwaar kinderland-onderzoek.
- **Horeca**: alles waar je tijdens het skiën onderweg op ski's kunt eten en drinken. Onderscheid:
  - `op de berg` — hut/bergrestaurant aan piste of lift;
  - `aan de piste in het dal` — bijv. Post Alm Kaltenbach (telt nog net);
  - niet opnemen: restaurants/hotels in het dorp die je niet op ski's bereikt (bijv. Hotel Post Kaltenbach).
- **Basiskaart**: eigen Protomaps `.pmtiles`-uitsnede (geen bulk-download van tegelservers).
