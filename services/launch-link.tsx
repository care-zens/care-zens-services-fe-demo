import type { ReactNode } from 'react'
import { osUrl } from '@/lib/site'
import { launchPath } from './paths'

type Props = { slug: string; as?: string; name?: string; children: ReactNode; className?: string }

/** Opens a workflow in its own browser tab, so the visitor keeps the page they came from. */
export function LaunchLink({ slug, as, name, children, className }: Props) {
  return (
    <a href={slug === 'clinic-management-os' ? osUrl : launchPath(slug, as)} target="_blank" rel="noopener" className={className}>
      {children}
      <span className="sr-only">{name && ` ${name}`} (opens in a new tab)</span>
    </a>
  )
}
