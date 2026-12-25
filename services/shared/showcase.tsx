'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { ServiceIcon } from '@/components/service-icon'
import { WorkflowFilm, type FilmPart } from './film'

export type ShowItem = { slug: string; name: string; short: string; headline: string; seconds: number; parts: FilmPart[] }

/** One recorded workflow at a time, large. */
export function VideoShowcase({ items }: { items: ShowItem[] }) {
  const [active, setActive] = useState(0)
  const item = items[active]
  return (
    <div>
      <div role="group" aria-label="Choose a video" className="-mx-5 mb-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-5 py-1 md:mx-0 md:px-0.5">
        {items.map((it, i) => (
          <button key={it.slug} type="button" aria-pressed={i === active} onClick={() => setActive(i)} className="flex h-11 shrink-0 items-center gap-2 rounded-full px-4.5 text-[15px] font-semibold whitespace-nowrap ring-1 ring-white/25 transition hover:bg-white/10 aria-pressed:bg-white aria-pressed:text-[#0b2b28]">
            <ServiceIcon slug={it.slug} className="size-4.5" />
            {it.short}
          </button>
        ))}
      </div>
      <WorkflowFilm key={item.slug} slug={item.slug} seconds={item.seconds} parts={item.parts} title={`The ${item.name.toLowerCase()} workflow in use`} />
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xl font-semibold tracking-tight md:text-2xl">{item.headline}</p>
        <Link href={`/${item.slug}`} className="flex min-h-11 items-center gap-1.5 font-semibold text-[#ffc678] hover:underline">See the whole page<ArrowRight className="size-4" aria-hidden="true" /></Link>
      </div>
    </div>
  )
}
