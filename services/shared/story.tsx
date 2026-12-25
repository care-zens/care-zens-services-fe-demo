'use client'

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Devices } from './devices'
import { shotsOf, type WorkflowPage } from './page'

/** The story in five parts. The devices stay on the screen while the words scroll past. */
export function Story({ page, children }: { page: Pick<WorkflowPage, 'slug' | 'chapters' | 'scene'>; children: ReactNode }) {
  const { slug, chapters, scene } = page
  const shots = useMemo(() => shotsOf({ slug, chapters }), [slug, chapters])
  const list = useRef<HTMLOListElement>(null)
  const progress = useRef(0)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const box = list.current
    if (!box) return
    const parts = [...box.children]
    const narrow = window.matchMedia('(max-width: 1023px)')
    const measure = () => {
      const r = box.getBoundingClientRect()
      if (r.bottom < -400 || r.top > window.innerHeight + 400) return
      // On a phone the words are read under the devices, on a computer next to them.
      const line = window.innerHeight * (narrow.matches ? 0.78 : 0.55)
      progress.current = Math.min(1, Math.max(0, (line - r.top) / r.height))
      let n = 0
      parts.forEach((part, i) => {
        if (part.getBoundingClientRect().top < line) n = i
      })
      setActive(n)
    }
    measure()
    window.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      window.removeEventListener('scroll', measure)
      window.removeEventListener('resize', measure)
    }
  }, [])

  return (
    <>
      <div className="px-5 md:px-[max(2.5rem,calc((100%-82rem)/2))]">{children}</div>
      <div className="relative mx-auto grid max-w-[96rem] lg:grid-cols-[minmax(0,27rem)_1fr] lg:gap-6 lg:pl-[max(2.5rem,calc((100%-82rem)/2))]">
        <div className="sticky top-0 z-10 h-[58svh] pt-16 max-lg:bg-gradient-to-b max-lg:from-[#0a3331] max-lg:to-[#082523] lg:order-2 lg:h-svh lg:pt-14">
          <Devices shots={shots} label={scene} active={active} progress={progress} className="size-full" />
          <div className="absolute inset-x-5 bottom-3 flex gap-1.5 lg:inset-x-16 lg:bottom-10" aria-hidden="true">
            {chapters.map((c, i) => <span key={c.title} className="h-1 flex-1 overflow-hidden rounded-full bg-white/18"><span className={`block h-full origin-left rounded-full bg-accent transition-transform duration-700 ${i <= active ? '' : 'scale-x-0'}`} /></span>)}
          </div>
        </div>
        <ol ref={list} className="relative px-5 pb-24 lg:order-1 lg:px-0 lg:pb-[20svh]">
          {chapters.map((c, i) => (
            <li key={c.title} className={`flex min-h-[46svh] flex-col justify-center transition-opacity duration-500 lg:min-h-[86svh] ${i === active ? '' : 'opacity-55'}`}>
              <p className="flex items-center gap-3 font-semibold text-accent"><span className="tabular-nums">{i + 1}</span><span className="h-px w-8 bg-accent/60" aria-hidden="true" />{c.label}</p>
              <h3 className="mt-3 text-3xl leading-tight font-semibold tracking-tight text-balance md:text-4xl">{c.title}</h3>
              <p className="mt-4 text-lg leading-relaxed text-ink-foreground/85">{c.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </>
  )
}
