# RESEARCH.md: onderzoek fase 1 (gecontroleerd op 20-12-2026)

Alle feiten staan in `/data` en hebben een bron (`data/bronnen.json`). `npm run check-data` controleert dat. Dit document vat samen wat er gevonden is, wat onzeker is en wat niet te vinden was.

## Werkwijze

- **Bronnen**, in deze volgorde:
  1. Officiële sites: hochzillertal.com, hochfuegenski.com, mayrhofen.at, hintertuxergletscher.at, tux.at, eggalm.at, zillertalarena.com, spieljochbahn.at, wildkogel-arena.at, zillertal.at en best-of-zillertal.at (skibus).
  2. skiresort.info als tweede bron.
  3. OpenStreetMap/OpenSkiMap voor coördinaten, pistenummers en hutten die nergens anders staan.
- **Coördinaten van hutten** komen uit OpenStreetMap. Opgenomen zijn alleen eet- en drinkgelegenheden die binnen 120 m van een piste of lift liggen (`scripts`-analyse op OpenSkiMap-data).
- **Auto-reistijden** zijn met OSRM berekend, zonder sneeuw, verkeer of parkeerzoektijd. Reken er daarom ruim extra tijd bij.
- **Prijsniveau** (€–€€€€) is een eigen inschatting op basis van het concept van de hut, zoals zelfbediening of gourmet. Menukaarten zijn niet gecontroleerd, dus het veld heeft altijd het label `onzeker`.
- **Horeca:**
  - Opgenomen: alles wat je op ski's tegenkomt (`berg`) en plekken aan de piste in het dal (`dal-piste`, zoals de Postalm).
  - Niet opgenomen: restaurants in de dorpen, waaronder de hotels in Hochfügen-dorp en de restaurants aan de dorpspiste van Gerlos (31a).

## Basis en vervoer

- **Kornerhof:** het OSM-gebouw "Korner", Kornerweg 1, ligt op 47.29609, 11.86587. Dat klopt met de opgave.
- **Skibus Linie 3 (Kaltenbach)** heeft een eigen halte **"Kornerhof"** en rijdt in 6 minuten naar het dalstation van Hochzillertal.
  - Heen: 08:00, 08:30, 09:05, 09:40, 10:15 en 11:50.
  - Terug: elk half uur van 14:00 tot 18:00.
  - Geldig van 19-12-2026 t/m 04-04-2027.
- **Linie 4 (Aschau)** rijdt, zolang de skiroute Aschau open is, elk kwartier van "Ende Skiroute Aschau" naar het dalstation, tot 18:15.
- **Superskipass:**
  - 546 km piste en 181 liften in vier gebieden.
  - Seizoen 04-12-2026 t/m 11-04-2027.
  - Kinderen geboren in 2021 of later skiën gratis met een betalende volwassene.
  - Alle skibussen en de Zillertalbahn zijn gratis (behalve de stoomtrein).
- **Voorjaarsvakantie Noord 2027:** 20 t/m 28 februari. Dit zijn adviesdata.

## Samenvatting per gebied

- **Hochzillertal–Hochfügen (thuisberg)**
  - Bronnen noemen 89,1, 90,7 of 94 km; alle drie zijn opgenomen.
  - Openingstijden: Kaltenbach 07:30 eerste bergrit, 16:00 laatste dalrit. Hochfügen 08:15/09:00–16:00, met avondskiën op de Lamark-liften.
  - Zwergerl Club: bij Mountain View (1.760 m) en in Hochfügen.
  - De 8er-Alm is verbouwd. De Kalte Kuchl-gondel komt pas in 2027/28; de Pfaffenbühel-liften zijn al weg (OpenSkiMap kan ze nog tonen).
  - Er is geen pistekaart-PDF, alleen een interactief panorama.
- **Mayrhofen (Penken, Finkenberg, Rastkogel, Eggalm) en Ahorn**
  - Mountopolis: 142 km en 61 liften, Ahorn inbegrepen.
  - Er is geen dalafdaling van de Penken. Ahorn heeft een dalafdaling van 5,5 km.
  - Officiële rondes zijn opgenomen: XXL, Fun + Action, HöhenmeterFresser en de familieronde Ahorn.
  - Harakiri: 78%; de lengte is 2 km (officieel) of 1,2 km (skiresort.info).
  - Parkeren voor de Penken: bij de Horbergbahn (gratis). Bij de Penkenbahn kun je niet parkeren.
- **Hintertuxer Gletscher**
  - Het hele jaar open, 08:15–16:30.
  - Bronnen noemen 58, 62 of 64 km piste.
  - Nieuwe 10er Tuxer Ferner sinds oktober 2026.
  - Schwarze Pfanne: 6 km (tux.at) of 7 km met 960 hm (skiresort.info).
  - Gletscherrunde: ca. 60 km en 15.000 hm. Tussen Eggalm en Hintertux neem je de skibus.
- **Zillertal Arena**
  - 150 km en 52 liften. De openingstijden 2026/27 zijn opgenomen, de Gerlossteinbahn als apart gebied.
  - Höhenfresser: 11 km en 1.920 hm. Dalafdaling Zell (piste 10): 2,5 km.
- **Spieljoch**
  - 21,1 km en 10 liften, open van 11-12 t/m 29-03.
  - Heiße Kante: 2,7 km en 800 hm. Daarnaast een rodelbaan van 5,5 km.
- **Wildkogel (bonus)**
  - 75 km. Verlichte rodelbaan van 14 km. Seizoen 05-12 t/m 04-04.

## Tegenstrijdigheden (bewaard als meerdere opgaven)

- **Pistekilometers:**
  - Hochzillertal–Hochfügen: 89,1 / 90,7 / 94 km.
  - Hintertux: 58 / 62 / 64 km.
  - Zillertal 3000: "tot 206" / 151 km.
- **Hoogtes:**
  - Albergo: 2.400 / 2.340 m.
  - Kashütte: 2.000 / 2.085 m.
  - Kristallhütte: 2.147 / 2.148 m.
- **Lengtes:**
  - Schwarze Pfanne: 6 / 7 km. De 12 km uit de bouwprompt is niet teruggevonden.
  - Harakiri: 2 / 1,2 km.
- **Openingstijden:**
  - Hochzillertal: "16:00 laatste dalrit" tegenover "pistes tot 16:30".
  - Montana Alm: 11–14 en 18–21 uur tegenover "tot ca. 24 uur".
- **Wildkogel en de Superskipass:**
  - Volgens de Zillertal Arena geldt de pas daar vanaf 2 dagen.
  - Wildkogel verkoopt zelf een combinatiepas.
  - zillertal.at noemt Wildkogel niet.
  - Daarom heeft het het label `onzeker`. Vraag het aan de kassa.

## Niet gevonden

- **Pistekaarten:** officiële PDF's ontbreken voor Hochzillertal–Hochfügen, de Zillertal Arena en Spieljoch (er zijn alleen interactieve kaarten). Mayrhofen heeft wel een panorama, maar als JPG.
- **Zillertal Arena:** de Arena-Tour 1/2 (liftvolgorde), de kleurverdeling, kinderopvang, snowparks en de volledige huttenlijst. De officiële site laadt die via JavaScript; de eerste 10 hutten waren wel leesbaar.
- **Kinderopvang:** de leeftijdsgrens van het Zwergerl Club Hochzillertal staat niet op de site. In Mayrhofen is geen kinderopvang in het skigebied gevonden.
- **Hintertux:** regels voor sluiting bij storm, en de hoogtes en coördinaten van de meeste hutten (ze staan niet in OSM).
- **Reistijd per Zillertalbahn** naar Mayrhofen en Zell: de dienstregeling-PDF is gelinkt maar niet uitgelezen. Dat volgt in fase 3 (functie 13).
- **Kristallhütte "vernieuwd voor dec. 2026":** niet bevestigd door de officiële site.
- **Tuxerjochhaus:** alleen van juni tot september open, dus niet opgenomen als winterhut.

### Hutten met label `onzeker`

- Zillertaler Schi-Alm (Hochzillertal – Hochfügen): Alleen bekend uit OpenStreetMap. Of hij deze winter open is, is niet gecontroleerd.
- Boxenstopp (Hochzillertal – Hochfügen): Alleen bekend uit OpenStreetMap.
- Schistadl (Hochzillertal – Hochfügen): Alleen bekend uit OpenStreetMap.
- Café Wedelstube (Hochzillertal – Hochfügen): Alleen bekend uit OpenStreetMap.
- sChic Lifestyle & Bar (Hochzillertal – Hochfügen): Alleen bekend uit OpenStreetMap.
- Wiespointalm (Mayrhofen – Penken, Finkenberg, Rastkogel & Eggalm): Geen coördinaat gevonden.
- Don Fritz (Mayrhofen – Penken, Finkenberg, Rastkogel & Eggalm): Geen coördinaat gevonden.
- Hiatamadl Après-Ski-Stadl (Mayrhofen – Penken, Finkenberg, Rastkogel & Eggalm): Alleen bekend uit OpenStreetMap.
- Waldhaus / Waldhütte (Mayrhofen – Penken, Finkenberg, Rastkogel & Eggalm): De officiële lijst noemt 'Waldhütte' (Rastkogel), OpenStreetMap 'Waldhaus'. Niet zeker dat het om dezelfde hut gaat.
- Kasermandl (Vorderlanersbach) (Mayrhofen – Penken, Finkenberg, Rastkogel & Eggalm): Alleen bekend uit OpenStreetMap. Niet verwarren met Kasermandl am Penken.
- Edelhütte (Mayrhofen – Ahorn): Geen coördinaat gevonden; mogelijk een berghut buiten de pistes.
- Restaurant Beim Hesser (Hintertuxer Gletscher): Alleen bekend uit OpenStreetMap.
- Rosenalm (Zillertal Arena (Zell – Gerlos – Königsleiten – Hochkrimml)): Alleen bekend uit OpenStreetMap.
- Bergrestaurant Panoramaalm (Zillertal Arena (Zell – Gerlos – Königsleiten – Hochkrimml)): Alleen bekend uit OpenStreetMap.
- Sterngucker (Zillertal Arena (Zell – Gerlos – Königsleiten – Hochkrimml)): Alleen bekend uit OpenStreetMap.
- Jan Senn Hütte (Zillertal Arena (Zell – Gerlos – Königsleiten – Hochkrimml)): Alleen bekend uit OpenStreetMap.
- Berg Geist Alm (Zillertal Arena (Zell – Gerlos – Königsleiten – Hochkrimml)): Alleen bekend uit OpenStreetMap.
- Fussalm (Zillertal Arena (Zell – Gerlos – Königsleiten – Hochkrimml)): Alleen bekend uit OpenStreetMap.
- Neue Kotahornalm (Gerlosstein (Hainzenberg)): Alleen bekend uit OpenStreetMap; ligt ca. 90 m van de piste.
- Sonnenstüberl Arbiskogel (Gerlosstein (Hainzenberg)): Alleen bekend uit OpenStreetMap.
- Krocha Alm (Zillertal Arena (Zell – Gerlos – Königsleiten – Hochkrimml)): Alleen bekend uit OpenStreetMap.
- Saustadl (Zillertal Arena (Zell – Gerlos – Königsleiten – Hochkrimml)): Alleen bekend uit OpenStreetMap.
- Jogg'l Kessl (Zillertal Arena (Zell – Gerlos – Königsleiten – Hochkrimml)): Alleen bekend uit OpenStreetMap.

### Hutten zonder coördinaat (niet op de kaart)

Wiespointalm, Don Fritz, Edelhütte, Sommerbergalm, Spannagelhaus, Gletscherhütte, Restaurant Hochleger, Filzsteinalm, Königsleitner Skistüberl, Skihütte (Kohleralmhof)

### Routes met label `onzeker` of `één bron`

- Pistetip: Krössbichl (6) (één bron)
- Pistetip: Marchkopf (13) (één bron)
- Pistetip: Neuhütten (3) (één bron)
- Pistetip: Obitraudi (4, Hochfügen) (één bron)
- Pistetip: van de 8er Jet naar het dal (Hochfügen) (één bron)
- Marthas Run (huttentocht) (één bron)
- Kristall Circuit (Kaltenbach – Hochfügen – Kaltenbach) (één bron)
- Kornerhof-route: rondje Hochfügen (onzeker)
- Höhenfresser – Übergangsjoch tot Zell (één bron)
- Dalafdaling Zell (piste 10) (één bron)
- ArenaTour (Zell – Gerlos – Königsleiten – Hochkrimml en terug) (één bron)

### Telling per gebied

| Gebied | Hutten (berg / dal-piste) | Routes |
|---|---|---|
| Hochzillertal – Hochfügen | 16 / 7 | 11 |
| Mayrhofen – Penken, Finkenberg, Rastkogel & Eggalm | 29 / 2 | 6 |
| Mayrhofen – Ahorn | 4 / 1 | 3 |
| Hintertuxer Gletscher | 6 / 1 | 2 |
| Zillertal Arena (Zell – Gerlos – Königsleiten – Hochkrimml) | 24 / 4 | 3 |
| Gerlosstein (Hainzenberg) | 4 / 0 | 0 |
| Spieljoch (Fügen) | 5 / 1 | 0 |
| Ski Arena Wildkogel (Neukirchen/Bramberg) | 4 / 0 | 0 |
