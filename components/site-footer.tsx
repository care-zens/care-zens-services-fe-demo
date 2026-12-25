import Image from 'next/image'
import Link from 'next/link'
import { ArrowUp } from 'lucide-react'
import { EarlyAccessLink } from '@/components/early-access'
import { workflowPages, workflowPath, serviceFor } from '@/services'
import { osUrl, site, www } from '@/lib/site'

const groups: { title: string; links: [name: string, href: string][] }[] = [
  { title: 'Services', links: [...workflowPages.map(({ slug }): [string, string] => [serviceFor(slug).name, workflowPath(slug)]), ['Carezens OS', osUrl]] },
  { title: 'Explore', links: [['All workflows', '/#services'], ['Why Carezens', '/#why'], ['How services connect', '/#together'], ['Films', '/#videos'], ['Questions', '/#questions'], ['Get early access', www('/#early-access')]] },
  { title: 'Company', links: [['Carezens home', www('/')], ['About us', www('/about')], ['Partner with us', www('/partners')], ['Blog', www('/blog')], ['Careers', www('/careers')], ['Contact us', www('/contact')]] },
  { title: 'Legal', links: [['Terms & conditions', www('/terms')], ['Privacy policy', www('/privacy')], ['App privacy notice', www('/app-privacy')], ['Disclaimer', www('/disclaimer')], ['Cookie policy', www('/cookies')]] },
]

const link = 'tap hover:text-ink-foreground hover:underline'

export function SiteFooter() {
  return (
    <footer className="bg-ink text-[15px] text-ink-foreground/75">
      <div className="mx-auto flex max-w-[82rem] flex-col gap-10 px-5 pt-16 pb-[max(2.5rem,env(safe-area-inset-bottom))] md:px-10 md:pt-20 min-[1400px]:px-0">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <p className="max-w-2xl text-3xl font-semibold tracking-tight text-balance text-ink-foreground md:text-5xl">Every kind of care. One connected plan.</p>
          <div className="flex flex-wrap gap-3">
            <EarlyAccessLink className="h-12 rounded-full bg-[#f2a541] px-6 text-base font-semibold text-[#241503] transition hover:brightness-105">Join early access</EarlyAccessLink>
            <a href={www('/contact')} className="flex h-12 items-center rounded-full px-6 text-base font-semibold text-ink-foreground ring-1 ring-white/30 transition hover:bg-white/10">Contact us</a>
          </div>
        </div>

        <div className="grid gap-10 border-t border-white/15 pt-10 lg:grid-cols-[17rem_1fr] lg:gap-14">
          <div className="flex flex-col items-start gap-4">
            <Link href="/" className="flex min-h-11 items-center gap-2 text-xl font-bold tracking-tight text-ink-foreground">
              <Image src="/icon.svg" alt="" width={30} height={30} aria-hidden="true" />
              <span>Care<span className="text-[#7fe8dc]">zens</span></span>
            </Link>
            <p className="max-w-sm leading-relaxed">Video, clinic and home doctor visits, ambulances, blood and medicines, designed to work together.</p>
            <address className="leading-relaxed not-italic">
              <strong className="block font-semibold text-ink-foreground">{site.legalName}</strong>
              {site.address}
            </address>
            <ul className="flex flex-col">
              <li><a href={`tel:${site.phoneE164}`} className={link}>{site.phone}</a></li>
              <li><a href={site.whatsapp} target="_blank" rel="noopener" className={link}>WhatsApp<span className="sr-only">(opens in a new tab)</span></a></li>
              {site.emails.map((email) => <li key={email}><a href={`mailto:${email}`} className={link}>{email}</a></li>)}
            </ul>
          </div>
          <div className="grid grid-cols-2 gap-x-5 gap-y-9 md:grid-cols-4">
            {groups.map(({ title, links }) => (
              <nav key={title} aria-label={title} className="flex flex-col gap-2">
                <h2 className="text-base font-semibold text-ink-foreground">{title}</h2>
                <ul className="flex flex-col gap-0.5">
                  {links.map(([name, href]) => (
                    <li key={href}>{href.startsWith('/') ? <Link href={href} className={link}>{name}</Link> : <a href={href} className={link}>{name}</a>}</li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <p className="border-t border-white/15 pt-6 leading-relaxed">
          Carezens is launching soon, and care cannot be booked through this website. The workflows use sample data and do not give
          medical advice, diagnosis or treatment. In an emergency, contact your local emergency services or go to the nearest
          emergency department.
        </p>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <p>Copyright {new Date().getFullYear()} {site.legalName}. All rights reserved.</p>
          <a href="#main" className={`${link} gap-1.5`}>Back to top<ArrowUp className="size-4" aria-hidden="true" /></a>
        </div>
      </div>
    </footer>
  )
}
