# Zillertal Skigids

Persoonlijke, offline bruikbare skigids (PWA) voor alle Zillertal-skigebieden met de Zillertaler Superskipass. Vertrekpunt: de Kornerhof in Kaltenbach. Gemaakt voor iPhone, in het Nederlands.

- **Gebieden**: kerncijfers, instappunten en reistijd vanaf de Kornerhof, links naar officiële pistekaarten en webcams.
- **Kaart**: pistes, liften, hutten en de Kornerhof, en je eigen locatie (alleen op het scherm). Werkt offline.
- **Routes**: tochten, afdalingen en tips, met stappen en de laatste bus naar huis.
- **Hutten**: op de berg of aan de piste in het dal. Filters voor "zonder ski's", prijs, reserveren en gebied.
- Elk gegeven heeft een bron en een zekerheid (officieel, meerdere bronnen, één bron of onzeker). Als bronnen elkaar tegenspreken zie je alle waarden.

## Lokaal draaien

```bash
npm install
npm run dev          # ontwikkelserver op http://localhost:5173
npm run build        # typecheck en productiebuild in dist/
npm run preview      # productiebuild bekijken (service worker actief)
npm run check-data   # alle data en bronverwijzingen valideren
```

Testen op de iPhone: draai `npm run build && npx vite preview --host` en open het getoonde netwerkadres op de iPhone (zelfde wifi). Kies daarna in Safari Deel › Zet op beginscherm. Let op: de service worker en GPS werken alleen via https of localhost. Voor gebruik onderweg moet de app dus op een https-adres staan (zie Deploy).

## Offline

Na één keer openen staat alles in de cache: de app, alle data, de basiskaart van het hele dal (zoom 8–14, ongeveer 15 MB), de lettertypes en de pistes en liften. De officiële pistekaart-PDF's, webcams en websites zijn alleen links en hebben internet nodig. Zonder netwerk toont de app "Offline · data van [datum]".

## Data bijwerken (per seizoen)

Alle inhoud staat als JSON in `data/` en wordt gevalideerd met de Zod-schema's in `src/schema.ts`.

| Bestand | Inhoud |
|---|---|
| `data/config.json` | reisdata, seizoen, Kornerhof |
| `data/bronnen.json` | alle bronnen (url, titel, gecontroleerd_op) |
| `data/regios.json`, `data/gebieden.json` | skigebieden, instappunten, reistijden |
| `data/hutten.json` | hutten en horeca langs de piste |
| `data/routes.json` | routes en tips |
| `data/geo/*.geojson` | pistes, liften en skigebieden (OpenSkiMap) |
| `public/tiles/` | offline basiskaart (Protomaps), gebundeld in `tegels.bin` + `index.json` |

1. Pas de getallen aan en zet `gecontroleerd_op` van de bron op de datum van controle. Zet een tegenstrijdigheid als `{ "opgaven": [...], "opmerking": "..." }`.
2. `npm run fetch-openskimap`: haalt de nieuwste pistes en liften op (OpenSkiMap-export, gefilterd op het Zillertal).
3. `npm run build-basemap`: haalt de basiskaart opnieuw op. Daarbij worden alleen de tegels binnen het dal uit de dagelijkse Protomaps-build gelezen.
4. `npm run check-data` en daarna `npm run build`.

Onderzoeksnotities, tegenstrijdigheden en open punten staan in [RESEARCH.md](RESEARCH.md).

## Deploy

Elke push naar `main` bouwt en publiceert de app automatisch via GitHub Actions op GitHub Pages: https://tomhooijer-svg.github.io/zillertal-skigids/ (workflow in `.github/workflows/deploy.yml`). De output is statisch en het pad relatief (`base: "./"`), dus `dist/` werkt ook op elke andere https-host.

## Bronnen en licenties

- Kaartdata: © [OpenStreetMap-bijdragers](https://www.openstreetmap.org/copyright), ODbL.
- Basiskaarttegels, stijl, lettertypes en sprites: [Protomaps](https://protomaps.com), op basis van OSM. De stijl valt onder BSD-3, de lettertypes (Noto) onder OFL.
- Pistes en liften: [OpenSkiMap](https://openskimap.org), afgeleid van OSM (ODbL).
- Reistijden berekend met [OSRM](https://project-osrm.org) op OSM-wegen.
- Kaartweergave: [MapLibre GL JS](https://maplibre.org) (BSD-3).
- Feitelijke gegevens over skigebieden en hutten komen van officiële websites, skiresort.info, bergfex en de dienstregelingen. Per item staat de bron erbij en in `data/bronnen.json`.
- Teksten zijn eigen korte samenvattingen. Menukaarten en beschrijvingen zijn niet overgenomen, er wordt naar verwezen. Officiële pistekaarten worden alleen gelinkt.
- Alleen voor persoonlijk gebruik. Geen account, geen tracking, en de locatie wordt niet opgeslagen.
