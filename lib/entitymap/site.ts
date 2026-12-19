import en from "@/messages/en.json";
import fi from "@/messages/fi.json";
import { COMPANY_METADATA, SITE_CONFIG } from "@/lib/constants";
import type { EntitySpec, PageSpec, SiteSpec } from "./build";

/**
 * Nora Soini (norasoini.fi) as an entity map. Quotes point at message keys in
 * messages/fi.json and en.json, the same text the pages show, so the map
 * follows copy edits. Entity ids are permanent.
 */

export type Locale = "fi" | "en";
type PageKey = "home" | "services" | "about" | "pricing" | "contact";

const BASE_URL = COMPANY_METADATA.url.replace(/\/$/, "");
const ROUTES = SITE_CONFIG.i18n.routes;

function page(route: keyof typeof ROUTES | null, metadataKey: "homepage" | PageKey): PageSpec<Locale> {
  const path = (locale: Locale) => {
    const prefix = locale === "fi" ? "" : `/${locale}`;
    return route ? `${prefix}/${ROUTES[route][locale]}` : prefix || "/";
  };
  const title = (locale: Locale) => {
    const messages = locale === "fi" ? fi : en;
    return (messages.page as Record<string, { metadata: { title: string } }>)[metadataKey].metadata
      .title;
  };
  return {
    fi: { path: path("fi"), title: title("fi") },
    en: { path: path("en"), title: title("en") },
  };
}

const faq = (category: number, item: number) =>
  `component.faq.categories.${category}.items.${item}.answer`;
const service = (index: number) => `page.services.items.${index}`;

const entities: Array<EntitySpec<Locale, PageKey>> = [
  // ── Who ─────────────────────────────────────────────────────────────────
  {
    id: "e_001",
    type: "Person",
    schemaType: "Person",
    group: "who",
    name: "Nora Soini",
    url: { fi: `${BASE_URL}/`, en: `${BASE_URL}/en` },
    description: {
      fi: "Läsnäolon ja systeemisyyden lyhytterapeutti (LST) ja kraniosakraaliterapeutti Espoosta. Hän tarjoaa lyhytterapiaa Espoon Tapiolassa ja etänä, kraniosakraaliterapiaa Tapiolassa sekä näitä yhdistäviä hoitoja. Yrittäjänä vuodesta 2011.",
      en: "A short-term therapist in presence and systemic approaches (LST) and a craniosacral therapist from Espoo, Finland. She offers short-term therapy in Tapiola, Espoo and online, craniosacral therapy in Tapiola, and sessions that combine the two. Self-employed since 2011.",
    },
    chunks: [
      { page: "about", key: "page.about.hero.heading", contentType: "definition" },
      { page: "home", key: "page.homepage.about.description", line: 0 },
      { page: "about", key: "page.about.intro.paragraphsBeforeBento.0", from: { fi: "Vuonna 2011", en: "In 2011" }, sentences: 1 },
      { page: "contact", key: "page.contact.contact.email", contentType: "statistic" },
    ],
    relations: [
      ["OFFERS", "e_010"],
      ["OFFERS", "e_011"],
      ["OFFERS", "e_012"],
      ["AFFILIATED_WITH", "e_003"],
      ["RELATES_TO", "e_013"],
      ["DESCRIBED_BY", "e_014"],
      ["DESCRIBED_BY", "e_015"],
      ["DESCRIBED_BY", "e_016"],
      ["DESCRIBED_BY", "e_017"],
      ["DESCRIBED_BY", "e_018"],
      ["DESCRIBED_BY", "e_019"],
    ],
  },
  {
    id: "e_003",
    type: "Place",
    schemaType: "Place",
    group: "who",
    name: { fi: "Tapiola, Espoo", en: "Tapiola, Espoo, Finland" },
    alternateName: ["Espoo", "Tapiola"],
    sameAs: ["https://www.wikidata.org/wiki/Q47034"],
    description: {
      fi: "Nora Soinin vastaanoton sijainti: Tapiolan alue Espoossa. Lyhytterapiaa voi saada myös etänä videopuhelulla; kraniosakraalihoidot ovat aina paikan päällä.",
      en: "Where Nora Soini's practice is: the Tapiola area of Espoo. Short-term therapy is also available online by video call; craniosacral treatments are always in person.",
    },
    chunks: [
      { page: "services", key: `${service(0)}.body`, line: 1 },
      { page: "home", key: "page.homepage.hero.trust3" },
      { page: "home", key: faq(2, 3), sentences: 1 },
    ],
  },

  // ── Services and prices ─────────────────────────────────────────────────
  {
    id: "e_010",
    type: "Service",
    schemaType: "Service",
    group: "services",
    name: { fi: "Lyhytterapia", en: "Short-term therapy" },
    alternateName: ["LST-lyhytterapia", "Läsnäolon ja systeemisyyden lyhytterapia"],
    tag: { fi: "89 € / 60 min", en: "€89 / 60 min" },
    url: { fi: `${BASE_URL}/${ROUTES.services.fi}`, en: `${BASE_URL}/en/${ROUTES.services.en}` },
    description: {
      fi: "Tavoitteellista, käytännönläheistä keskusteluapua Espoon Tapiolassa tai etänä. 60 minuuttia, 89 € kerta. Tyypillisesti 5–20 kertaa, kerran viikossa tai joka toinen viikko.",
      en: "Goal-oriented, practical conversational support in Tapiola, Espoo or online. 60 minutes, €89 per session. Typically 5–20 sessions, once a week or every two weeks.",
    },
    chunks: [
      { page: "home", key: faq(0, 0), sentences: 2, contentType: "definition" },
      { page: "pricing", key: "page.pricing.body", line: 0, contentType: "statistic" },
      { page: "home", key: faq(2, 0), sentences: 2 },
      { page: "services", key: `${service(0)}.body`, line: 0 },
    ],
    relations: [
      ["DEPENDS_ON", "e_013"],
      ["PRODUCED_BY", "e_001"],
      ["SUITED_FOR", "e_020", { confidence: "declared" }],
    ],
  },
  {
    id: "e_011",
    type: "Service",
    schemaType: "Service",
    group: "services",
    name: { fi: "Kraniosakraaliterapia", en: "Craniosacral therapy" },
    alternateName: ["Cranio", "Kranio"],
    tag: { fi: "89 € / 60 min", en: "€89 / 60 min" },
    url: { fi: `${BASE_URL}/${ROUTES.services.fi}`, en: `${BASE_URL}/en/${ROUTES.services.en}` },
    description: {
      fi: "Lempeä, kevyeen ja kuuntelevaan kosketukseen perustuva hoito, joka tukee rentoutumista ja rauhoittumista. Vastaanotolla Tapiolassa, 60 minuuttia, 89 €. Täydentävä hyvinvointihoito, joka ei korvaa lääketieteellistä tutkimusta tai hoitoa.",
      en: "A gentle treatment based on light, listening touch that supports relaxation and calm. In person in Tapiola, 60 minutes, €89. A complementary wellbeing treatment that does not replace medical examination or treatment.",
    },
    chunks: [
      { page: "services", key: `${service(1)}.body`, line: 3, contentType: "definition" },
      { page: "pricing", key: "page.pricing.body", line: 1, contentType: "statistic" },
      { page: "home", key: faq(1, 1) },
      { page: "services", key: `${service(1)}.body`, line: 14 },
    ],
    relations: [["SUITED_FOR", "e_020", { confidence: "declared" }]],
  },
  {
    id: "e_012",
    type: "Service",
    schemaType: "Service",
    group: "services",
    name: { fi: "Yhdistelmähoito", en: "Combination session" },
    tag: { fi: "129 € / 90 min", en: "€129 / 90 min" },
    url: { fi: `${BASE_URL}/${ROUTES.services.fi}`, en: `${BASE_URL}/en/${ROUTES.services.en}` },
    description: {
      fi: "Lyhytterapia ja kraniosakraaliterapia samalla käynnillä: ensin keskustelu, sitten kehollinen hoito. Tapiolassa, 90 minuuttia, 129 €.",
      en: "Short-term therapy and craniosacral therapy in one visit: a conversation first, then body-based treatment. In Tapiola, 90 minutes, €129.",
    },
    chunks: [
      { page: "services", key: `${service(2)}.body`, line: 0, contentType: "definition" },
      { page: "pricing", key: "page.pricing.body", line: 2, contentType: "statistic" },
      { page: "services", key: "page.services.visitFlow.description", contentType: "procedure" },
    ],
    relations: [
      ["INCLUDES", "e_010"],
      ["INCLUDES", "e_011"],
    ],
  },
  {
    id: "e_013",
    type: "Methodology",
    schemaType: "DefinedTerm",
    group: "method",
    name: { fi: "Läsnäolon ja systeemisyyden lyhytterapia (LST)", en: "Presence and Systemic Therapy (LST)" },
    alternateName: ["LST"],
    description: {
      fi: "Nora Soinin terapiasuuntaus: työskentelyssä painottuu läsnäolo eli pysähtyminen hetkeen ja kokemuksen tutkiminen, sekä systeeminen näkökulma, joka huomioi ihmissuhteet, vuorovaikutuksen ja elämäntilanteen kokonaisuutena.",
      en: "The therapy approach Nora Soini practises: the work emphasises presence, stopping in the moment to explore experience, and a systemic perspective that takes relationships, interaction and the whole life situation into account.",
    },
    chunks: [
      { page: "home", key: faq(0, 0), from: { fi: "Työskentelyssä", en: "The work emphasises" }, sentences: 1, contentType: "definition" },
    ],
  },

  // ── Booking and terms ───────────────────────────────────────────────────
  {
    id: "e_014",
    type: "Concept",
    schemaType: "DefinedTerm",
    group: "terms",
    name: { fi: "Ajanvaraus ja maksaminen", en: "Booking and payment" },
    description: {
      fi: "Ajan voi varata sivuston Varaa aika -painikkeella, sähköpostilla nora@norasoini.fi tai yhteydenottolomakkeella; vastaus tulee yleensä 1–2 arkipäivässä. Tapaaminen maksetaan paikan päällä.",
      en: "Sessions are booked with the site's Book a session button, by email to nora@norasoini.fi or with the contact form; replies usually come within 1–2 business days. Sessions are paid in advance by card when booking.",
    },
    chunks: [
      { page: "home", key: faq(3, 1), contentType: "procedure" },
      { page: "home", key: faq(3, 2) },
    ],
  },
  {
    id: "e_015",
    type: "Concept",
    schemaType: "DefinedTerm",
    group: "terms",
    name: { fi: "Peruutusehdot", en: "Cancellation policy" },
    description: {
      fi: "Peruutukset sähköpostilla vähintään 24 tuntia ennen aikaa. Myöhässä perutusta ajasta veloitetaan koko hinta.",
      en: "Cancellations by email at least 24 hours before the appointment. Late cancellations are charged the full session fee.",
    },
    chunks: [
      { page: "home", key: faq(4, 1), sentences: 2 },
      { page: "home", key: faq(4, 0), sentences: 1 },
    ],
  },
  {
    id: "e_016",
    type: "Concept",
    schemaType: "DefinedTerm",
    group: "terms",
    name: { fi: "Kela-korvaus ja työnantajan tuki", en: "Kela reimbursement and employer support" },
    description: {
      fi: "Lyhytterapia ei tällä hetkellä ole Kela-korvattavaa, joten asiakas maksaa sen itse. Osa työnantajista tukee terapiaa osana työhyvinvointietuja.",
      en: "Short-term therapy is not currently reimbursed by Kela, so clients pay for it themselves. Some employers cover therapy as part of occupational wellbeing benefits.",
    },
    chunks: [{ page: "home", key: faq(3, 0), from: { fi: "Lyhytterapia ei", en: "Short-term therapy is not" }, sentences: 2 }],
  },
  {
    id: "e_017",
    type: "Concept",
    schemaType: "DefinedTerm",
    group: "terms",
    name: { fi: "Luottamuksellisuus", en: "Confidentiality" },
    description: {
      fi: "Kaikki terapiakäynneillä käsitelty on luottamuksellista, ja Nora Soinia sitoo vaitiolovelvollisuus.",
      en: "Everything discussed in therapy sessions is confidential, and Nora Soini is bound by professional confidentiality.",
    },
    chunks: [{ page: "home", key: faq(0, 2), sentences: 3 }],
  },
  {
    id: "e_018",
    type: "Concept",
    schemaType: "DefinedTerm",
    group: "terms",
    name: { fi: "Etävastaanotto", en: "Online sessions" },
    description: {
      fi: "Terapiakäynnit onnistuvat myös etänä videopuhelulla. Kraniosakraalihoidot tehdään aina paikan päällä.",
      en: "Therapy sessions can also be held online by video call. Craniosacral treatments are always in person.",
    },
    chunks: [{ page: "home", key: faq(2, 1) }],
  },
  {
    id: "e_019",
    type: "Concept",
    schemaType: "DefinedTerm",
    group: "terms",
    name: { fi: "Maksuton tutustumispuhelu", en: "Free introductory call" },
    description: {
      fi: "Ennen ajanvarausta voi pyytää maksuttoman, sitoutumattoman 15 minuutin tutustumispuhelun lomakkeella tai sähköpostilla.",
      en: "Before booking you can ask for a free, no-commitment 15-minute introductory call with the contact form or by email.",
    },
    chunks: [
      { page: "home", key: faq(3, 3), sentences: 2 },
    ],
  },

  // ── Who it is for ───────────────────────────────────────────────────────
  {
    id: "e_020",
    type: "Concept",
    schemaType: "Audience",
    group: "method",
    name: { fi: "Tilanteet, joissa Nora voi auttaa", en: "Situations Nora can help with" },
    description: {
      fi: "Stressi, kuormitus tai uupumus, elämän käännekohdat, selkeyden ja suunnan etsiminen, syvempi itseymmärrys sekä lempeä kehollinen tuki palautumiseen.",
      en: "Stress, strain or exhaustion, turning points in life, looking for clarity and direction, deeper self-understanding, and gentle body-based support for recovery.",
    },
    chunks: [
      { page: "home", key: "page.homepage.situations.cards.0.description" },
      { page: "home", key: "page.homepage.situations.cards.1.description" },
      { page: "home", key: "page.homepage.situations.cards.2.description" },
      { page: "home", key: faq(0, 1), sentences: 2 },
    ],
  },
];

export const SITE: SiteSpec<Locale, PageKey> = {
  publisher: COMPANY_METADATA.name,
  baseUrl: BASE_URL,
  locales: ["fi", "en"],
  messages: { fi, en },
  pages: {
    home: page(null, "homepage"),
    services: page("services", "services"),
    about: page("about", "about"),
    pricing: page("pricing", "pricing"),
    contact: page("contact", "contact"),
  },
  groups: [
    { id: "who", title: { fi: "Kuka ja missä", en: "Who and where" } },
    { id: "services", title: { fi: "Palvelut ja hinnat", en: "Services and prices" } },
    { id: "method", title: { fi: "Työtapa ja kenelle", en: "Approach and who it is for" } },
    { id: "terms", title: { fi: "Ajanvaraus ja ehdot", en: "Booking and terms" } },
  ],
  entities,
};

export const ENTITYMAP_PATHS: Record<Locale, { html: string; json: string }> = {
  fi: { html: "/entitymap.html", json: "/entitymap.json" },
  en: { html: "/entitymap-en.html", json: "/entitymap-en.json" },
};

export const entityMapUrl = (locale: Locale, kind: "html" | "json") =>
  `${BASE_URL}${ENTITYMAP_PATHS[locale][kind]}`;
