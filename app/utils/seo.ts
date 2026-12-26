// What search engines, link previews and AI assistants are told about each page.
// One table feeds the page tags, the sitemap and llms.txt, so they can't disagree.
export const SITE = 'https://loosecannons.metaincognita.com'
export const SITE_NAME = 'Loose Cannons'
const FIRST_PUBLISHED = '2026-12-26'

export interface PageInfo {
  title: string
  /** 160 characters at most: search results cut off the rest. */
  description: string
  /** Shows only the visitor's own play, so there is nothing for a searcher to find. */
  personal?: true
}

export const PAGES: Record<string, PageInfo> = {
  '/': { title: 'Loose Cannons: the casino sea battle game, free', description: 'Four ships, two dice and a price on every missile. Play the casino sea battle for pretend money, with the true odds, the house\'s cut and the story on show.' },
  '/battle/': { title: 'Fight a sea battle for pretend money', description: 'Place four ships, roll the dice and see what sinks. Turn on the X-ray at any time to see what the next missile is really worth.' },
  '/lab/': { title: 'War Room: is an extra missile ever worth it?', description: 'Never buy, buy one, buy when it\'s close, buy all five: run hundreds of thousands of sea battles and see the cost.' },
  '/learn/': { title: 'Learn how the casino sea battle works', description: 'Short, plain-English lessons on the casino sea battle game: what four missiles are worth, what an extra one costs, and where to put your ships.' },
  '/learn/odds/': { title: 'Sea battle odds: what four missiles are worth', description: 'Three battles in four pay nothing. The exact chance of sinking one ship, two, three or all four, and where each dollar goes.' },
  '/learn/extra/': { title: 'Should you buy an extra missile?', description: 'The price of one more shot changes with the board, but it is always too much. Set up any board and compare the price with the worth.' },
  '/learn/placing/': { title: 'Where should you place your ships?', description: 'Corners, edges or spread out? Three hundred thousand battles show why the arrangement makes no difference when dice pick the square.' },
  '/learn/point/': { title: 'House Rules: the point, the doubles and the seven', description: 'Craps-style rules for sea battle, where it matters how you place your ships. See the best of 633,432 fleets for each point, worked out exactly.' },
  '/learn/glossary/': { title: 'Sea battle glossary in plain English', description: 'Payback, for one, near miss, fleet bonus and the other words you meet around the casino sea battle, each explained simply.' },
  '/story/': { title: 'From pencil and paper to the casino floor', description: 'The story of the ship-guessing game: Russian officers, plastic pegs, pirate shows on the Las Vegas Strip, and a 2026 casino machine.' },
  '/history/': { title: 'Your battles', description: 'Every battle of your session: what you bet, what you hit and what it paid. Kept only in your own browser.', personal: true },
  '/trophies/': { title: 'Your trophies', description: 'Trophies for trying things and learning how the battle works. None needs a bigger bet.', personal: true }
}

const withSlash = (path: string): string => path.endsWith('/') ? path : `${path}/`

export interface PageSeo extends PageInfo { url: string }

/** What to say about an address, or null when it isn't one of our pages. */
export function pageSeo(path: string): PageSeo | null {
  const key = withSlash(path)
  const page = PAGES[key]
  return page ? { ...page, url: SITE + key } : null
}

/** Pages a searcher could want. */
export function publicUrls(): string[] {
  return Object.entries(PAGES).filter(([, p]) => !p.personal).map(([path]) => SITE + path)
}

/** schema.org facts: the site, who makes it, and this page. */
export function structuredData(page: PageSeo, updated: string): object {
  const maker = { '@type': 'Organization', '@id': 'https://metaincognita.com/#organization', 'name': 'Metaincognita', 'url': 'https://metaincognita.com/' }
  const app = {
    '@type': 'WebApplication',
    '@id': `${SITE}/#app`,
    'name': SITE_NAME,
    'url': `${SITE}/`,
    'description': PAGES['/']!.description,
    'applicationCategory': 'EducationalApplication',
    'operatingSystem': 'Any',
    'browserRequirements': 'Requires JavaScript',
    'isAccessibleForFree': true,
    'offers': { '@type': 'Offer', 'price': '0', 'priceCurrency': 'USD' },
    'image': `${SITE}/og-image.png`,
    'datePublished': FIRST_PUBLISHED,
    'dateModified': updated,
    'author': { '@id': maker['@id'] },
    'publisher': { '@id': maker['@id'] }
  }
  const web = {
    '@type': 'WebPage',
    '@id': `${page.url}#webpage`,
    'url': page.url,
    'name': page.title,
    'description': page.description,
    'inLanguage': 'en',
    'dateModified': updated,
    'isPartOf': { '@id': app['@id'] },
    'author': { '@id': maker['@id'] }
  }
  return { '@context': 'https://schema.org', '@graph': [maker, app, web] }
}

export function sitemapXml(): string {
  const urls = publicUrls().map(u => `  <url><loc>${u}</loc></url>`).join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
}

/** A plain-text guide to the site for AI assistants (llmstxt.org). */
export function llmsTxt(): string {
  const line = (path: string): string => `- [${PAGES[path]!.title}](${SITE}${path}): ${PAGES[path]!.description}`
  const lessons = Object.keys(PAGES).filter(p => p.startsWith('/learn/') && p !== '/learn/')
  return `# ${SITE_NAME}

> A free, browser-based version of the sea battle games that reached casinos in 2026: four ships on a 6 by 6 grid, two dice that pick the square, pretend money. The true odds and the house's cut are always on show. No real money is wagered and there is no account. It is part of the Metaincognita casino simulators.

Loose Cannons is an educational tool, not a gambling product. The bet buys four missiles and returns 94.4% in the long run, worked out exactly from the reported prizes. An extra missile returns 88%. Where the ships are placed makes no difference.

## Pages

${['/', '/battle/', '/lab/', '/story/', '/learn/'].map(line).join('\n')}

## Lessons

${lessons.map(line).join('\n')}

## Optional

- [Metaincognita](https://metaincognita.com): the suite of casino simulators this belongs to
`
}
