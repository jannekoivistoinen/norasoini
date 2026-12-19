import { COMPANY_METADATA } from "@/lib/constants";
import { buildEntityMap } from "./build";
import { renderEntityMapHtml, type EntityMapPageCopy } from "./render-html";
import { ENTITYMAP_PATHS, SITE, entityMapUrl, type Locale } from "./site";

const COPY: Record<Locale, EntityMapPageCopy> = {
  fi: {
    title: "Nora Soini faktoina | Entity map",
    description:
      "Nora Soinin vastaanoton faktat yhdellä sivulla: kuka ja missä, palvelut ja hinnat, työtapa sekä ajanvaraus ja ehdot. Jokainen asia on määritelty kerran ja lainattu norasoini.fi:stä.",
    h1: "Nora Soini faktoina",
    lead: "Kuka Nora Soini on, mitä hoitoja hän tarjoaa, mitä ne maksavat ja millä ehdoilla. Jokainen asia on määritelty kerran, ja sen tueksi on lainaus norasoini.fi-sivustolta. Sivu on tehty tekoälyavustajille, hakukoneille ja ihmisille avoimessa EntityMap v1.0 -muodossa.",
    homeLabel: "Nora Soini etusivu",
    publisher: "Julkaisija",
    entities: "entiteettiä",
    quotes: "lainausta",
    updated: "Päivitetty",
    moreQuotes: (n) => (n === 1 ? "1 lainaus lisää" : `${n} lainausta lisää`),
    retrieved: "haettu",
    footer:
      "Tämä sivu luodaan samasta aineistosta kuin sen JSON-versio, ja lainaukset luetaan samoista teksteistä, jotka sivustolla näkyvät.",
  },
  en: {
    title: "Nora Soini in facts | Entity map",
    description:
      "The facts about Nora Soini's practice on one page: who and where, services and prices, approach, booking and terms. Each is defined once and quoted from norasoini.fi.",
    h1: "Nora Soini in facts",
    lead: "Who Nora Soini is, what treatments she offers, what they cost and on what terms. Each thing is defined once and backed by a quote from norasoini.fi. The page is made for AI assistants, search engines and people, in the open EntityMap v1.0 format.",
    homeLabel: "Nora Soini home page",
    publisher: "Publisher",
    entities: "entities",
    quotes: "quotes",
    updated: "Updated",
    moreQuotes: (n) => (n === 1 ? "1 more quote" : `${n} more quotes`),
    retrieved: "retrieved",
    footer:
      "This page is generated from the same data as its JSON version, and the quotes are read from the same texts the website shows.",
  },
};

export function entityMapJson(locale: Locale) {
  return new Response(JSON.stringify(buildEntityMap(SITE, locale).map, null, 2), {
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}

export function entityMapHtml(locale: Locale) {
  const other: Locale = locale === "fi" ? "en" : "fi";
  const html = renderEntityMapHtml(buildEntityMap(SITE, locale), {
    lang: locale,
    brand: "Nora Soini",
    homeUrl: locale === "fi" ? `${COMPANY_METADATA.url}/` : `${COMPANY_METADATA.url}/en`,
    pageUrl: entityMapUrl(locale, "html"),
    jsonUrl: entityMapUrl(locale, "json"),
    alternates: [
      { lang: other, label: other === "fi" ? "Suomeksi" : "In English", url: entityMapUrl(other, "html") },
    ],
    copy: COPY[locale],
    theme: {
      background: "#E1D9CB",
      card: "#F1ECE3",
      ink: "#1f2a26",
      muted: "#4a5a54",
      accent: "#2F4F46",
      accentInk: "#ffffff",
      font: "'Instrument Sans',system-ui,-apple-system,Segoe UI,sans-serif",
      displayFont: "'Instrument Serif',Georgia,serif",
    },
  });
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8" } });
}

export { ENTITYMAP_PATHS };
