import en from "@/messages/en.json";
import fi from "@/messages/fi.json";
import { COMPANY_METADATA, SITE_CONFIG, localePath } from "@/lib/constants";
import { plain } from "@/lib/entitymap/build";

/**
 * Schema.org JSON-LD for every page, one @graph per page with shared @ids.
 *
 * Every fact here must be visible on the site. Names, descriptions and FAQ
 * answers are read from messages/*.json, so copy edits flow through. Prices
 * are written out for schema.org, and the build fails if a price or length is
 * no longer in that service's copy on the services page (see `mustAppear`).
 */

export type Locale = "fi" | "en";
const MESSAGES = { fi, en } as const;

const BASE_URL = COMPANY_METADATA.url.replace(/\/$/, "");
const ROUTES = SITE_CONFIG.i18n.routes;

export const ids = {
  website: `${BASE_URL}/#website`,
  business: `${BASE_URL}/#localbusiness`,
  person: `${BASE_URL}/#person`,
  service: (i: number) => `${BASE_URL}/#service-${i + 1}`,
};

export function pageUrl(locale: Locale, route: keyof typeof ROUTES | null) {
  if (!route) return locale === "fi" ? BASE_URL : `${BASE_URL}/en`;
  return `${BASE_URL}${localePath(locale, ROUTES[route][locale])}`;
}

/** Throws at build time if `needle` is missing from `source`. */
function mustAppear(needle: string, source: string, where: string) {
  if (!plain(source).includes(needle)) {
    throw new Error(
      `structured-data: "${needle}" is no longer in ${where}; update lib/structured-data.ts`,
    );
  }
}

/** Services in the order of page.services.items. */
const SERVICES = [
  {
    price: 89,
    minutes: 60,
    online: true,
    name: { fi: "Lyhytterapia", en: "Short-term therapy" },
    priceText: { fi: "Hinta: 89 €", en: "Price: €89" },
  },
  {
    price: 89,
    minutes: 60,
    online: false,
    name: { fi: "Kraniosakraaliterapia", en: "Craniosacral therapy" },
    priceText: { fi: "Hinta: 89 €", en: "Price: €89" },
  },
  {
    price: 129,
    minutes: 90,
    online: false,
    name: {
      fi: "Yhdistelmähoito: lyhytterapia + kraniosakraaliterapia",
      en: "Combination session: short-term therapy + craniosacral therapy",
    },
    priceText: { fi: "Hinta: 129 €", en: "Price: €129" },
  },
] as const;

const PRICE_RANGE = "89–129 €";

for (const locale of ["fi", "en"] as const) {
  SERVICES.forEach((s, i) => {
    const item = MESSAGES[locale].page.services.items[i];
    const where = `${locale} service ${i + 1} on the services page`;
    mustAppear(s.name[locale], item.title, where);
    mustAppear(s.priceText[locale], item.body, where);
    mustAppear(`${s.minutes} min`, item.body, where);
  });
}

const serviceName = (locale: Locale, i: number) => SERVICES[i].name[locale];

const address = {
  "@type": "PostalAddress",
  addressLocality: "Espoo",
  addressCountry: "FI",
};

function website(locale: Locale) {
  return {
    "@type": "WebSite",
    "@id": ids.website,
    name: COMPANY_METADATA.name,
    url: `${BASE_URL}/`,
    inLanguage: locale,
    publisher: { "@id": ids.person },
  };
}

function person(locale: Locale) {
  const m = MESSAGES[locale];
  return {
    "@type": "Person",
    "@id": ids.person,
    name: "Nora Soini",
    url: pageUrl(locale, "about"),
    email: COMPANY_METADATA.contact.email,
    image: `${BASE_URL}/og-image.jpg`,
    jobTitle: m.page.about.credentials.titles.slice(0, 2),
    knowsAbout: [0, 1].map((i) => serviceName(locale, i)),
    address,
    worksFor: { "@id": ids.business },
  };
}

function offer(locale: Locale, i: number) {
  const s = SERVICES[i];
  return {
    "@type": "Offer",
    price: String(s.price),
    priceCurrency: "EUR",
    url: pageUrl(locale, "services"),
    itemOffered: { "@id": ids.service(i) },
  };
}

function service(locale: Locale, i: number) {
  const item = MESSAGES[locale].page.services.items[i];
  const espoo = { "@type": "City", name: "Espoo" };
  return {
    "@type": "Service",
    "@id": ids.service(i),
    name: serviceName(locale, i),
    description: plain(item.intro),
    url: pageUrl(locale, "services"),
    provider: { "@id": ids.business },
    areaServed: SERVICES[i].online ? [espoo, locale === "fi" ? "Verkossa" : "Online"] : espoo,
    offers: offer(locale, i),
  };
}

function business(locale: Locale) {
  const m = MESSAGES[locale];
  return {
    "@type": ["LocalBusiness", "HealthAndBeautyBusiness"],
    "@id": ids.business,
    name: COMPANY_METADATA.name,
    description: plain(m.page.homepage.metadata.description),
    url: `${BASE_URL}/`,
    email: COMPANY_METADATA.contact.email,
    image: `${BASE_URL}/og-image.jpg`,
    priceRange: PRICE_RANGE,
    address,
    areaServed: [{ "@type": "City", name: "Espoo" }, locale === "fi" ? "Verkossa" : "Online"],
    founder: { "@id": ids.person },
    contactPoint: {
      "@type": "ContactPoint",
      email: COMPANY_METADATA.contact.email,
      contactType: "customer service",
      availableLanguage: ["Finnish", "English"],
    },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: m.component.nav.services,
      itemListElement: SERVICES.map((_, i) => offer(locale, i)),
    },
  };
}

type FaqItem = { question: string; answer: string };

function faqPage(locale: Locale, url: string) {
  const items = (MESSAGES[locale].component.faq.categories as { items: FaqItem[] }[]).flatMap(
    (c) => c.items,
  );
  return {
    "@type": "FAQPage",
    "@id": `${url}#faq`,
    inLanguage: locale,
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: plain(item.answer) },
    })),
  };
}

const graph = (...nodes: object[]) => ({ "@context": "https://schema.org", "@graph": nodes });
const allServices = (locale: Locale) => SERVICES.map((_, i) => service(locale, i));

/** Home: who, what, where, and the FAQ shown on the page. */
export function homeGraph(locale: Locale) {
  return graph(
    website(locale),
    business(locale),
    person(locale),
    ...allServices(locale),
    faqPage(locale, pageUrl(locale, null)),
  );
}

/**
 * Services page: the three services with prices. The FAQ is repeated on
 * several pages, but Google wants FAQPage markup on one of them only: home.
 */
export function servicesGraph(locale: Locale) {
  return graph(...allServices(locale), business(locale));
}

export function aboutGraph(locale: Locale) {
  return graph({
    ...person(locale),
    description: plain(MESSAGES[locale].page.about.hero.heading),
  });
}

export function contactGraph(locale: Locale) {
  return graph(business(locale), person(locale));
}
