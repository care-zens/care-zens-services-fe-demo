import Link from 'next/link'
import { workflowPages, workflowPath, serviceFor } from '@/services'
import { osUrl, site, www } from '@/lib/site'

const groups: { title: string; links: [name: string, href: string][] }[] = [
  { title: 'Services', links: [...workflowPages.map(({ slug }): [string, string] => [serviceFor(slug).name, workflowPath(slug)]), ['Carezens OS', osUrl]] },
  { title: 'Carezens', links: [['Main website', www('/')], ['About us', www('/about')], ['Partner with us', www('/partners')], ['Contact us', www('/contact')]] },
  { title: 'Legal', links: [['Terms & conditions', www('/terms')], ['Privacy policy', www('/privacy')], ['Disclaimer', www('/disclaimer')]] },
]

export function SiteFooter() {
  const link = 'tap hover:text-ink-foreground hover:underline'
  return (
    <footer className="bg-ink text-sm text-ink-foreground/75">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 pt-16 pb-[max(2.5rem,env(safe-area-inset-bottom))]">
        <p className="max-w-xl text-3xl font-semibold tracking-tight text-balance text-ink-foreground md:text-5xl">Every kind of care. One connected plan.</p>
        <p className="max-w-xl leading-relaxed">
          Carezens is launching soon, and care cannot be booked through this website. The workflows use sample data and do not give
          medical advice, diagnosis or treatment. In an emergency, contact your local emergency services or go to the nearest
          emergency department.
        </p>
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 border-t border-white/15 pt-8 md:grid-cols-3">
          {groups.map(({ title, links }) => (
            <div key={title} className="flex flex-col gap-1.5">
              <h2 className="font-semibold text-ink-foreground">{title}</h2>
              <ul className="flex flex-col">
                {links.map(([name, href]) => (
                  <li key={href}>{href.startsWith('/') ? <Link href={href} className={link}>{name}</Link> : <a href={href} className={link}>{name}</a>}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="border-t border-white/15 pt-5">Copyright {new Date().getFullYear()} {site.legalName}. All rights reserved.</p>
      </div>
    </footer>
  )
}
