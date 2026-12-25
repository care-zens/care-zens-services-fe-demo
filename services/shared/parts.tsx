import type { ReactNode } from 'react'
import Image from 'next/image'
import { ArrowRight, Plus, Power } from 'lucide-react'
import type { Faq } from '@/lib/faq'
import { LaunchLink } from '@/services/launch-link'
import type { Shot } from './device-scene'
import { screenOf, type WorkflowPage } from './page'
import css from './os.module.css'

type Tone = 'mint' | 'white' | 'sage' | 'dark' | 'teal' | 'amber'

/** A full-width panel that slides over the one before it. */
export function Panel({ id, tone = 'mint', flush, titleId, children }: { id: string; tone?: Tone; flush?: boolean; titleId: string; children: ReactNode }) {
  return <section id={id} aria-labelledby={titleId} className={`${css.panel} ${tone === 'mint' ? '' : css[tone]} ${flush ? css.flush : ''}`}>{children}</section>
}

/** A big headline in two colours, with the explanation at the right. */
export function Head({ id, title, accent, children, className = '' }: { id: string; title: string; accent: string; children?: ReactNode; className?: string }) {
  return (
    <div data-reveal="" className={`mb-10 grid gap-5 md:mb-14 lg:grid-cols-[1.7fr_1fr] lg:items-end lg:gap-16 ${className}`}>
      <h2 id={id} className="text-[clamp(2.1rem,5vw,4.6rem)] leading-[1.04]">{title} <em>{accent}</em></h2>
      {children && <p className="max-w-xl text-lg leading-relaxed opacity-85 lg:justify-self-end">{children}</p>}
    </div>
  )
}

/** "One request. The right people answer." becomes a first part and a coloured second part. */
export const twoTone = (text: string): [string, string] => {
  const cut = text.search(/[.,] /) + 1
  return cut ? [text.slice(0, cut), text.slice(cut + 1)] : [text, '']
}

/** The strongest pair of screens of a service: a computer with a phone if it has one, otherwise two phones. */
export function heroShot({ slug, chapters }: Pick<WorkflowPage, 'slug' | 'chapters'>): Shot {
  const found = chapters.findIndex((c) => c.front === 'b' && !c.bPhone)
  const n = found < 0 ? chapters.findIndex((c) => c.front === 'b') : found
  return { a: screenOf(slug, n + 1, 'a'), b: screenOf(slug, n + 1, 'b'), bPhone: Boolean(chapters[n].bPhone), front: 'b' }
}

function Handset({ src, className }: { src: string; className: string }) {
  return (
    <div className={`${css.phone} overflow-hidden rounded-[13%/6%] border-[6px] border-[#05100f] bg-[#05100f] ${className}`}>
      <Image src={src} alt="" width={664} height={1484} sizes="260px" preload className="block w-full rounded-[9%/4.2%]" />
    </div>
  )
}

/** Real screens of the workflow, turned towards the words. */
export function Tilted({ shot, label }: { shot: Shot; label: string }) {
  return (
    <div role="img" aria-label={label} className={`${css.show} relative h-88 sm:h-[34rem] lg:h-full lg:min-h-[38rem]`}>
      {shot.bPhone ? (
        <>
          <Handset src={shot.b} className="absolute top-2 left-[44%] w-44 rotate-3 sm:w-64 lg:top-[9%] lg:left-[42%] lg:w-68" />
          <Handset src={shot.a} className="absolute top-12 left-[8%] w-44 -rotate-3 sm:left-[16%] sm:w-64 lg:top-[19%] lg:left-[6%] lg:w-68" />
        </>
      ) : (
        <>
          <div className={`${css.desk} absolute top-4 left-[12%] w-[44rem] overflow-hidden rounded-2xl sm:w-[56rem] lg:top-[13%] lg:left-[10%] lg:w-[66rem]`}>
            <Image src={shot.b} alt="" width={1720} height={1052} sizes="(min-width: 640px) 1056px, 680px" preload fetchPriority="high" className="block w-full" />
          </div>
          <Handset src={shot.a} className="absolute top-16 left-5 w-36 sm:top-28 sm:w-52 lg:top-[31%] lg:left-0 lg:w-56" />
        </>
      )}
    </div>
  )
}

/** The way into the workflow, which opens in a new tab. */
export function LaunchPanel({ page, name }: { page: WorkflowPage; name: string }) {
  return (
    <div data-walk="play" className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0e554f] to-[#061c1b] text-white shadow-[0_50px_110px_rgb(2_18_17/.35)] md:rounded-[2rem] lg:grid lg:min-h-[34rem] lg:grid-cols-[25rem_1fr] lg:gap-14">
      <div className="flex flex-col items-start justify-center gap-6 p-6 sm:p-10 lg:pr-0">
        <h3 className="text-3xl leading-tight font-semibold text-balance md:text-4xl">{name}</h3>
        <LaunchLink slug={page.slug} name={name} className="flex h-16 items-center gap-3 rounded-full bg-[#f2a541] px-8 text-xl font-semibold text-[#241503] transition hover:-translate-y-0.5"><Power className="size-6" aria-hidden="true" />Launch</LaunchLink>
        <div className="w-full">
          <p className="text-[15px] text-[#d6ece9]">Or open one role directly</p>
          <ul className="mt-1 max-w-sm">
            {page.people.map((p) => (
              <li key={p.key} className="border-b border-white/18">
                <LaunchLink slug={page.slug} as={p.key} className="group flex min-h-13 items-center justify-between gap-3 text-lg font-semibold transition-colors hover:text-[#ffc678]">{p.name}<ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden="true" /></LaunchLink>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <Tilted shot={heroShot(page)} label={`Two real screens of the ${name.toLowerCase()} workflow.`} />
    </div>
  )
}

export function Questions({ faqs }: { faqs: Faq[] }) {
  return (
    <div className="border-t-2 border-[#0b2b28]">
      {faqs.map(({ question, answer }) => (
        <details key={question} className="faq group border-b border-[#0b2b28]/18">
          <summary className="flex min-h-18 cursor-pointer list-none items-center justify-between gap-6 py-5 text-xl font-semibold tracking-tight transition-colors hover:text-[#0b6560] md:text-2xl [&::-webkit-details-marker]:hidden">
            {question}
            <Plus className="size-7 shrink-0 text-[#0b6560] transition-transform duration-300 group-open:rotate-45" aria-hidden="true" />
          </summary>
          <p className="max-w-3xl pb-7 text-lg leading-relaxed text-[#46615d]">{answer}</p>
        </details>
      ))}
    </div>
  )
}
