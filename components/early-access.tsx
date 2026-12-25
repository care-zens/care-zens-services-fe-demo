import type { ReactNode } from 'react'
import { earlyAccessUrl } from '@/lib/site'

/** The early-access form is on the main website, so nobody types personal details here. */
export function EarlyAccessLink({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <a href={earlyAccessUrl} className={`inline-flex items-center ${className}`}>{children}</a>
}
