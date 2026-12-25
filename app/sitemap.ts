import type { MetadataRoute } from 'next'
import { workflowPages, workflowPath } from '@/services'
import { site } from '@/lib/site'

/** Change this date when the pages change. */
const updated = '2026-12-25'

export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', ...workflowPages.map(({ slug }) => workflowPath(slug))].map((path) => ({
    url: site.url + (path === '/' ? '' : path),
    lastModified: updated,
    changeFrequency: 'monthly',
    priority: path === '/' ? 1 : 0.8,
  }))
}
