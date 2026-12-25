/**
 * Renders schema.org structured data. Pass one node or a list of nodes; they are
 * wrapped in a single @graph so search engines can resolve @id references.
 */
export function JsonLd({ data }: { data: Record<string, unknown> | Array<Record<string, unknown>> }) {
  const graph = Array.isArray(data) ? data : [data]
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
}
