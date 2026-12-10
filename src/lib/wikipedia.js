/*
 * ============================================================
 * Wikipedia API uitleg (Stille Post)
 * ============================================================
 *
 * Doel:
 *   Korte info + foto over een gedenkplaats ophalen.
 *
 * Hoe werkt het?
 *   1. We nemen de plaatsnaam, bv. "Huis Anne Frank".
 *   2. We maken een paar zoekvarianten (volledige naam,
 *      woorden omgedraaid, korter stuk na "au" / " - ", …).
 *   3. We zoeken eerst in de UI-taal (nl/en), anders in de
 *      andere taal. Zo faalt EN-museumnaam niet meteen op NL-wiki.
 *   4. Van het eerste bruikbare resultaat halen we de summary:
 *      …/api/rest_v1/page/summary/{titel}
 *
 * Waarom zoeken op naam?
 *   Zelfde flow voor presets én later user-locaties.
 * ============================================================
 */

const cache = new Map()
const USER_AGENT = 'StillePost/0.1 (memorial map student project)'

/** Shared fetch headers for Wikipedia. */
function wikiHeaders() {
  return {
    Accept: 'application/json',
    'Api-User-Agent': USER_AGENT,
  }
}

/**
 * Maak eenvoudige zoekvarianten van een plaatsnaam.
 * Voorbeeld: "Huis Anne Frank" -> ook "Anne Frank Huis", "Anne Frank"
 */
function buildSearchQueries(name) {
  const queries = [name]
  const words = name.split(/\s+/).filter(Boolean)

  if (words.length >= 2) {
    // Eerste woord naar achteren: helpt bij "Huis Anne Frank"
    queries.push([...words.slice(1), words[0]].join(' '))
    // Zonder eerste woord
    queries.push(words.slice(1).join(' '))
  }

  // "Lieu de mémoire au Chambon-sur-Lignon" -> "Chambon-sur-Lignon"
  const afterAu = name.match(/\bau\s+(.+)$/i)
  if (afterAu?.[1]) queries.push(afterAu[1].trim())

  // "Nationaal Monument Kamp Vught - Fusilladeplaats"
  if (name.includes(' - ')) {
    const parts = name.split(' - ').map((part) => part.trim())
    queries.push(...parts)
  }

  return [...new Set(queries.filter(Boolean))]
}

/** Welke Wikipedia-talen proberen (UI-taal eerst). */
function languagesToTry(lang) {
  return lang === 'en' ? ['en', 'nl'] : ['nl', 'en']
}

/**
 * Zoek een Wikipedia-paginatitel op basis van één zoekterm + taal.
 */
export async function searchWikipediaTitle(name, lang = 'nl') {
  if (!name) return null

  const url =
    `https://${lang}.wikipedia.org/w/rest.php/v1/search/title` +
    `?q=${encodeURIComponent(name)}&limit=1`

  const response = await fetch(url, { headers: wikiHeaders() })
  if (!response.ok) return null

  const data = await response.json()
  const first = data.pages?.[0]
  // "key" is de URL-titel, bv. Kazerne_Dossin
  return first?.key || first?.title || null
}

/**
 * Zoek met naamvarianten + taal-fallback.
 * @returns {{ lang: string, title: string } | null}
 */
async function resolveWikipediaPage(name, preferredLang = 'nl') {
  const queries = buildSearchQueries(name)
  const langs = languagesToTry(preferredLang)

  for (const query of queries) {
    for (const lang of langs) {
      const title = await searchWikipediaTitle(query, lang)
      if (title) return { lang, title }
    }
  }

  return null
}

/**
 * Haal een korte Wikipedia-samenvatting op voor één paginatitel.
 * @param {{ lang?: string, title: string }} wiki
 */
export async function fetchWikipediaSummary(wiki) {
  if (!wiki?.title) return null

  const lang = wiki.lang || 'nl'
  const cacheKey = `${lang}:${wiki.title}`

  if (cache.has(cacheKey)) {
    return cache.get(cacheKey)
  }

  const url = `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(wiki.title)}`

  const response = await fetch(url, { headers: wikiHeaders() })
  if (!response.ok) {
    throw new Error(`Wikipedia ${response.status}`)
  }

  const data = await response.json()

  // Doorverwijspagina's / disambiguation zijn niet nuttig als locatie-info
  if (data.type && data.type !== 'standard') {
    throw new Error('No standard Wikipedia page')
  }

  const summary = {
    title: data.title,
    extract: data.extract || '',
    description: data.description || '',
    url:
      data.content_urls?.desktop?.page ||
      `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(wiki.title)}`,
    thumbnail: data.thumbnail?.source || null,
    lang,
  }

  cache.set(cacheKey, summary)
  return summary
}

/**
 * Info ophalen voor een locatie: slim zoeken op naam, daarna summary.
 */
export async function fetchLocationWikipedia(location, lang = 'nl') {
  if (!location?.name) return null

  const page = await resolveWikipediaPage(location.name, lang)
  if (!page) {
    throw new Error('No Wikipedia page found for name')
  }

  return fetchWikipediaSummary(page)
}
