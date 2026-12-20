// Datamodel van de Zillertal Skigids. Eén bron van waarheid voor types én validatie.
// Elk inhoudelijk item verwijst naar minstens één bron (bronIds → data/bronnen.json).
import { z } from "zod";

const datum = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "datum als JJJJ-MM-DD");
const lonLat = z.tuple([z.number().min(9).max(14), z.number().min(46).max(48)]);
const bronIds = z.array(z.string()).min(1, "minstens één bron");

export const Zekerheid = z.enum(["officieel", "meerdere bronnen", "één bron", "onzeker"]);

export const Bron = z.object({
  id: z.string(),
  url: z.string().url(),
  titel: z.string(),
  gecontroleerd_op: datum,
  /** officieel = site van het skigebied/de gemeente/vervoerder zelf */
  soort: z.enum(["officieel", "portal", "blog", "kaartdata", "berekend"]),
});

/** Een getal waar bronnen het niet over eens zijn: alle opgaven blijven bewaard. */
const opgave = z.object({ waarde: z.number(), bronId: z.string() });
export const Getal = z.union([
  z.number(),
  z.object({ opgaven: z.array(opgave).min(1), opmerking: z.string().optional() }),
]);

const basis = {
  bronIds,
  zekerheid: Zekerheid,
  /** afwijkende zekerheid voor afzonderlijke velden, bijv. { kindvriendelijk: "onzeker" } */
  zekerheidPerVeld: z.record(z.string(), Zekerheid).optional(),
  opmerking: z.string().optional(),
};

export const Reistijd = z.object({
  minuten: z.number(),
  toelichting: z.string().optional(),
  bronId: z.string(),
});

export const Instappunt = z.object({
  id: z.string(),
  naam: z.string(),
  plaats: z.string(),
  coord: lonLat.optional(),
  lift: z.string().optional(),
  parkeren: z.string().optional(),
  skibushalte: z.string().optional(),
  reistijdVanafKornerhof: z
    .object({ auto: Reistijd.optional(), ov: Reistijd.optional(), lopen: Reistijd.optional() })
    .optional(),
  ...basis,
});

export const Gebied = z.object({
  id: z.string(),
  naam: z.string(),
  regioId: z.string(),
  kort: z.string(),
  hoogte: z.object({ min: Getal.optional(), max: Getal.optional() }).optional(),
  pisteKm: z
    .object({
      totaal: Getal.optional(),
      blauw: Getal.optional(),
      rood: Getal.optional(),
      zwart: Getal.optional(),
      skiroute: Getal.optional(),
    })
    .optional(),
  liften: Getal.optional(),
  seizoen: z.object({ van: datum, tot: datum }).optional(),
  openingstijden: z.string().optional(),
  instappunten: z.array(Instappunt),
  verbindingen: z.string().optional(),
  /** naam van het skigebied in OpenSkiMap, om pistes/liften aan dit gebied te koppelen */
  openSkiMapNaam: z.string().optional(),
  dalafdaling: z.string().optional(),
  pistekaartPdf: z.string().url().optional(),
  interactieveKaart: z.string().url().optional(),
  webcams: z.array(z.string().url()).default([]),
  kinderen: z.string().optional(),
  snowpark: z.string().optional(),
  ...basis,
});

export const Regio = z.object({
  id: z.string(),
  naam: z.string(),
  gebiedIds: z.array(z.string()),
  pisteKm: Getal.optional(),
  liften: Getal.optional(),
  website: z.string().url().optional(),
  ...basis,
});

export const Hut = z.object({
  id: z.string(),
  naam: z.string(),
  gebiedId: z.string(),
  /** berg = hut/bergrestaurant aan piste of lift; dal-piste = in het dal maar op ski's bereikbaar */
  ligging: z.enum(["berg", "dal-piste"]),
  hoogte: z.number().optional(),
  coord: lonLat.optional(),
  bij: z.string().optional(),
  soort: z.enum(["hut", "bergrestaurant", "zelfbediening", "bar", "dalhut"]).optional(),
  prijsniveau: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]).optional(),
  reserveren: z.enum(["aanbevolen", "mogelijk", "niet nodig", "onbekend"]).optional(),
  /** bereikbaar voor wie niet skiet (oppas met peuter): via gondel en/of wandelpad */
  zonderSki: z.enum(["gondel", "wandelpad", "gondel+wandelpad", "nee", "onbekend"]).optional(),
  kindvriendelijk: z.string().optional(),
  betalen: z.string().optional(),
  website: z.string().url().optional(),
  menuUrl: z.string().url().optional(),
  omschrijving: z.string(),
  ...basis,
});

export const Stap = z.object({
  soort: z.enum(["lift", "piste", "skiroute", "bus", "trein", "lopen"]),
  naam: z.string(),
  nummer: z.string().optional(),
  opmerking: z.string().optional(),
});

export const Route = z.object({
  id: z.string(),
  naam: z.string(),
  gebiedIds: z.array(z.string()).min(1),
  soort: z.enum(["tour", "afdaling", "pistetip", "dalafdaling", "freeride-info", "kornerhof"]),
  niveau: z.enum(["blauw", "rood", "zwart", "skiroute", "gemengd"]),
  start: z.string().optional(),
  eind: z.string().optional(),
  lengteKm: Getal.optional(),
  hoogtemeters: Getal.optional(),
  stappen: z.array(Stap).default([]),
  besteTijd: z.string().optional(),
  laatsteTerug: z.string().optional(),
  tips: z.string(),
  ...basis,
});

export const Config = z.object({
  reis: z.object({ label: z.string(), van: datum, tot: datum, bronIds }),
  seizoen: z.object({ label: z.string(), van: datum, tot: datum, bronIds }),
  basis: z.object({
    naam: z.string(),
    adres: z.string(),
    coord: lonLat,
    skibushalte: z.string().optional(),
    ...basis,
  }),
});

export type Zekerheid = z.infer<typeof Zekerheid>;
export type Bron = z.infer<typeof Bron>;
export type Getal = z.infer<typeof Getal>;
export type Instappunt = z.infer<typeof Instappunt>;
export type Gebied = z.infer<typeof Gebied>;
export type Regio = z.infer<typeof Regio>;
export type Hut = z.infer<typeof Hut>;
export type Route = z.infer<typeof Route>;
export type Stap = z.infer<typeof Stap>;
export type Config = z.infer<typeof Config>;
