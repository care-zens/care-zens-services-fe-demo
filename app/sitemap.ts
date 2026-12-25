import type { MetadataRoute } from 'next'
import { workflowPages, workflowPath } from '@/services'
import { site } from '@/lib/site'

export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', ...workflowPages.map(({ slug }) => workflowPath(slug))].map((path) => ({
    url: site.url + (path === '/' ? '' : path),
    changeFrequency: 'monthly',
    priority: path === '/' ? 1 : 0.8,
  }))
}
