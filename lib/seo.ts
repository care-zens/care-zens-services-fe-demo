import type { Metadata } from 'next'
import { site } from '@/lib/site'
import { filmSeconds, type Film } from '@/lib/film'
import { ogImageAlt, ogImageSize } from '@/lib/og-image-meta'

// A page that sets its own openGraph/twitter objects no longer inherits the
// file-based app/opengraph-image, so the shared card is referenced explicitly.
const ogImage = { url: '/opengraph-image', ...ogImageSize, alt: ogImageAlt, type: 'image/png' }
const twitterImage = { url: '/twitter-image', ...ogImageSize, alt: ogImageAlt }

type PageMetadataInput = {
  /** Page title. The root layout template appends " | Carezens". */
  title: string
  description: string
  /** Path of the page, starting with "/". Used for the canonical URL and og:url. */
  path: string
  /** Optional title for social cards, when it should differ from the page title. */
  socialTitle?: string
  type?: 'website' | 'article'
  publishedTime?: string
  modifiedTime?: string
  noIndex?: boolean
  /** Path of a page-specific social image (1200×630). Defaults to the site-wide card. */
  image?: string
}

/**
 * Builds complete, consistent metadata for a page.
 *
 * Next.js replaces (rather than merges) nested objects such as `openGraph` and
 * `twitter` from parent layouts, so every page has to repeat siteName and
 * the Twitter card. This helper does that in one place.
 */
export function pageMetadata({
  title,
  description,
  path,
  socialTitle,
  type = 'website',
  publishedTime,
  modifiedTime,
  noIndex,
  image,
}: PageMetadataInput): Metadata {
  const shareTitle = socialTitle ?? `${title} | ${site.name}`

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      url: path,
      title: shareTitle,
      description,
      siteName: site.name,
      images: [image ? { ...ogImage, url: image, alt: shareTitle } : ogImage],
      ...(type === 'article' && publishedTime ? { publishedTime } : {}),
      ...(type === 'article' && modifiedTime ? { modifiedTime } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: shareTitle,
      description,
      images: [image ? { ...twitterImage, url: image, alt: shareTitle } : twitterImage],
    },
    ...(noIndex ? { robots: { index: false, follow: true } } : {}),
  }
}

export const organizationId = `${site.mainUrl}/#organization`
export const websiteId = `${site.url}/#website`

/** Who runs this website, and its name in search results. The home page carries both. */
export const siteJsonLd = [
  { '@type': 'Organization', '@id': organizationId, name: site.name, legalName: site.legalName, url: site.mainUrl, logo: `${site.mainUrl}/apple-icon.png` },
  { '@type': 'WebSite', '@id': websiteId, name: 'Carezens Services', alternateName: 'services.carezens.com', url: site.url, inLanguage: 'en', publisher: { '@id': organizationId } },
]

/** Breadcrumb list for structured data. Each item is [name, path]. */
export function breadcrumbJsonLd(items: Array<[name: string, path: string]>) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      item: `${site.url}${path === '/' ? '' : path}`,
    })),
  }
}

/** A video for structured data. Use it on the page that shows the video. */
export function filmJsonLd(film: Film) {
  return {
    '@type': 'VideoObject',
    '@id': `${site.url}/films/${film.id}.mp4#video`,
    name: film.title,
    description: film.description,
    thumbnailUrl: `${site.url}/films/${film.id}.webp`,
    contentUrl: `${site.url}/films/${film.id}.mp4`,
    uploadDate: '2026-12-16T00:00:00+05:30',
    duration: `PT${Math.round(filmSeconds(film))}S`,
    inLanguage: 'en',
    publisher: { '@id': organizationId },
  }
}

type PageJsonLdInput = {
  /** schema.org page type, e.g. AboutPage, ContactPage, CollectionPage or WebPage. */
  type?: string
  name: string
  description: string
  path: string
  /** Breadcrumb label for this page. Defaults to `name`. */
  crumb?: string
  extra?: Record<string, unknown>
}

/** WebPage node plus a Home › Page breadcrumb, for pages one level below the home page. */
export function pageJsonLd({ type = 'WebPage', name, description, path, crumb, extra }: PageJsonLdInput) {
  return [
    {
      '@type': type,
      '@id': `${site.url}${path}#webpage`,
      url: `${site.url}${path}`,
      name,
      description,
      inLanguage: 'en',
      isPartOf: { '@id': websiteId },
      about: { '@id': organizationId },
      ...extra,
    },
    ...(path === '/' ? [] : [breadcrumbJsonLd([['All services', '/'], [crumb ?? name, path]])]),
  ]
}
