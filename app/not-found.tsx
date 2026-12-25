import type { Metadata } from 'next'
import Link from 'next/link'
import css from '@/services/shared/os.module.css'

export const metadata: Metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <section className={`${css.silk} flex min-h-svh flex-col items-center justify-center gap-6 px-5 py-24 text-center`}>
      <h1 className="text-[clamp(2.4rem,6vw,4.75rem)] leading-[1.05]">This page has <em>moved.</em></h1>
      <p className="max-w-lg text-lg text-[#d6ece9]">All the services are on one page.</p>
      <Link href="/" className="flex h-13 items-center rounded-full bg-[#f2a541] px-6 text-[17px] font-semibold text-[#241503]">See all services</Link>
    </section>
  )
}
