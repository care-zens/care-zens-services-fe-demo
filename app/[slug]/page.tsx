import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, Check, Power, TriangleAlert } from 'lucide-react'
import { EarlyAccessLink } from '@/components/early-access'
import { faqJsonLd } from '@/lib/faq'
import { JsonLd } from '@/components/json-ld'
import { ServiceIcon } from '@/components/service-icon'
import { FilmFigure } from '@/components/film-figure'
import { workflowFor, workflowPages, workflowPath, notReal, serviceFor } from '@/services'
import { LaunchLink } from '@/services/launch-link'
import { calcs } from '@/services/shared/calc'
import { WorkflowFilm } from '@/services/shared/film'
import { LaptopFrame, PhoneFrame } from '@/services/shared/frames'
import { Bar, Calculator, Say, Silk, Walk } from '@/services/shared/os'
import css from '@/services/shared/os.module.css'
import { screenOf, type WorkflowPage } from '@/services/shared/page'
import { heroShot, Head, LaunchPanel, Panel, Questions, Tilted, twoTone } from '@/services/shared/parts'
import { Why } from '@/services/shared/why'
import { Place } from '@/services/shared/place'
import { Story } from '@/services/shared/story'
import { www } from '@/lib/site'
import { filmFor } from '@/lib/film'
import { filmJsonLd, pageJsonLd, pageMetadata } from '@/lib/seo'
import { walkthroughFlows } from '@/lib/walkthrough'

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () => workflowPages.map(({ slug }) => ({ slug }))

const pageTitle = (name: string) => `${name}: how it works`
const words = ['', 'One', 'Two', 'Three', 'Four', 'Five']
const links: [string, string][] = [['play', 'Workflow'], ['how', 'How it works'], ['film', 'Film'], ['why', 'Why Carezens'], ['compare', 'Compare'], ['place', 'Places'], ['questions', 'Questions']]
const stops = [
  { at: 'say', title: 'Say what you need', text: 'Type a sentence or keep the one you see, then choose “Run”. The workflow opens at that point.' },
  { at: 'play', title: 'The live workflow', text: 'Launch it with all roles, or open one role directly. It opens in a new tab.' },
  { at: 'film', title: 'The film', text: 'The same workflow, recorded. Select a chapter to go to that moment.' },
  { at: 'why', title: 'Why Carezens', text: 'Three things we built for the moments that usually go wrong.' },
  { at: 'calc', title: 'Your own numbers', text: 'Move the sliders and see the answer change.' },
  { at: 'place', title: 'Where it happens', text: 'See where each step happens, room by room.' },
]

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const page = workflowFor(slug)
  if (!page) return {}
  return pageMetadata({ title: pageTitle(serviceFor(slug).name), description: page.intro, path: workflowPath(slug), socialTitle: page.headline })
}

/** The picture that shows one person's own screen. */
function pictureOf(page: WorkflowPage, key: string) {
  const i = page.people.findIndex((p) => p.key === key)
  if (i === 0) return { src: screenOf(page.slug, page.chapters.findLastIndex((c) => c.front === 'a') + 1, 'a'), phone: true }
  // The other people come in the order in which the story meets them.
  const labels = [...new Set(page.chapters.filter((c) => c.front === 'b').map((c) => c.label))]
  const n = page.chapters.findIndex((c) => c.label === labels[i - 1])
  return { src: screenOf(page.slug, n + 1, 'b'), phone: Boolean(page.chapters[n].bPhone) }
}

export default async function TryPage({ params }: Props) {
  const { slug } = await params
  const page = workflowFor(slug)
  if (!page) notFound()
  const service = serviceFor(slug)
  const flow = walkthroughFlows.find((f) => f.slug === slug)!
  const film = filmFor(slug)
  const calc = calcs[slug]
  const others = workflowPages.filter((p) => p.slug !== slug)
  const [proof, proofEnd] = twoTone(page.proof.title)

  return (
    <>
      <JsonLd data={[...pageJsonLd({ name: pageTitle(service.name), description: page.intro, path: workflowPath(slug), crumb: `${service.name} workflow` }), filmJsonLd(film), faqJsonLd(page.faqs)]} />
      <Bar badge={service.name} links={links} inside launch={slug} />

      <section className={`${css.silk} overflow-hidden pb-16 md:pb-24`} aria-labelledby="try-title">
        <Silk />
        <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-8 lg:min-h-[min(56rem,100svh)] lg:grid-cols-[minmax(0,38rem)_1fr] lg:gap-10 lg:pl-[max(2.5rem,calc((100%-82rem)/2))]">
          <div className="z-10 flex flex-col items-start gap-5 px-5 pt-28 md:px-10 md:pt-36 lg:px-0 lg:py-32">
            <p className="flex items-center gap-2 rounded-full bg-white/10 py-1.5 pr-4 pl-3 text-[15px] font-medium text-[#d6ece9]"><ServiceIcon slug={slug} className="size-4.5 text-[#f2a541]" />Launching soon. Sample data, no sign-up</p>
            <h1 id="try-title" className="text-[clamp(2.6rem,min(5.2vw,10vh),5.1rem)] leading-[1.02]">{page.headline.replace(page.accent, '')}<em>{page.accent}</em></h1>
            <p className="max-w-lg text-lg leading-relaxed text-[#d6ece9] md:text-xl">{page.intro}</p>
            <Say sentences={page.say.map((s) => ({ ...s, slug }))} label="Tell the workflow what you need">
              {notReal[slug] && <p className="flex max-w-xl gap-2.5 text-[15px] leading-relaxed text-[#ffdcae]"><TriangleAlert className="mt-0.5 size-4.5 shrink-0" aria-hidden="true" />{notReal[slug]}</p>}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <LaunchLink slug={slug} className="flex h-13 items-center gap-2.5 rounded-full bg-[#f2a541] px-6 text-[17px] font-semibold text-[#241503] transition hover:-translate-y-0.5"><Power className="size-4.5" aria-hidden="true" />Launch the workflow</LaunchLink>
                <Walk stops={stops} className="flex h-13 items-center gap-2 text-[17px] font-semibold underline-offset-4 hover:underline" />
              </div>
            </Say>
          </div>
          <Tilted shot={heroShot(page)} label={`Two real screens of the ${service.name.toLowerCase()} workflow.`} />
        </div>
      </section>

      <Panel id="play" titleId="play-title">
        <Head id="play-title" title="One action." accent="Every screen stays in step.">Launch the working interface in a new tab. Open one role, or work through all roles step by step.</Head>
        <LaunchPanel page={page} name={service.name} />
      </Panel>

      <Panel id="how" tone="dark" titleId="how-title" flush>
        <Story page={{ slug, chapters: page.chapters, scene: page.scene }}>
          <Head id="how-title" title="How it works," accent="screen by screen." className="md:mb-0">{`Follow the workflow from start to finish. ${words[page.people.length]} people, one shared ${page.shared}, and nobody left guessing.`}</Head>
        </Story>
      </Panel>

      <Panel id="film" tone="white" titleId="film-title">
        <Head id="film-title" title="The complete workflow" accent={`in ${page.seconds} seconds.`}>{page.story ?? flow.story} This is the workflow itself, recorded in real time.</Head>
        <WorkflowFilm slug={slug} seconds={page.seconds} title={`The ${service.name.toLowerCase()} workflow in use`} parts={page.chapters.map((c, i) => ({ label: c.title, at: page.marks[i] }))} />
        <ul className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
          {page.moments.map((m, i) => (
            <li key={m.title} data-reveal="" className="border-t-2 border-[#0b2b28] pt-5">
              <span className={`${css.display} text-lg font-semibold text-[#0b6560]`} aria-hidden="true">0{i + 1}</span>
              <h3 className="mt-2 text-2xl font-semibold text-balance">{m.title}</h3>
              <p className="mt-2 text-lg leading-relaxed text-[#46615d]">{m.text}</p>
            </li>
          ))}
        </ul>
        <div className="mt-20 grid items-center gap-8 lg:grid-cols-[1fr_1.7fr] lg:gap-14">
          <div data-reveal="">
            <h3 className="text-3xl leading-tight font-semibold text-balance md:text-4xl">The same idea, as an animated film</h3>
            <p className="mt-4 text-lg leading-relaxed text-[#46615d]">{service.about}</p>
            <p className="mt-3 leading-relaxed text-[#46615d]">{service.note}</p>
          </div>
          <div data-reveal=""><FilmFigure film={film} /></div>
        </div>
      </Panel>

      <Panel id="why" tone="sage" titleId="why-title">
        <Head id="why-title" title={page.whyTitle[0]} accent={page.whyTitle[1]}>Three things we built for the moments that usually go wrong. All three work in the live workflow.</Head>
        <Why page={page} />
      </Panel>

      <Panel id="numbers" tone="teal" titleId="numbers-title">
        <Head id="numbers-title" title={calc.title[0]} accent={calc.title[1]}>{calc.sub}</Head>
        <Calculator slug={slug} />
      </Panel>

      <Panel id="compare" titleId="compare-title">
        <Head id="compare-title" title="The usual way." accent="And this way.">The same moments, side by side.</Head>
        <div role="table" aria-label={`The usual way and the Carezens way: ${service.name}`} className="overflow-hidden rounded-3xl bg-white shadow-[0_40px_100px_rgb(8_60_56/.13)] md:rounded-[2rem]">
          <div role="row" className="hidden grid-cols-[.8fr_1fr_1.2fr] font-semibold md:grid">
            <span role="columnheader" className="px-8 py-5 text-[#46615d]">The moment</span><span role="columnheader" className="px-8 py-5 text-[#46615d]">The usual way</span><span role="columnheader" className="bg-[#0b7a75] px-8 py-5 text-white">With Carezens</span>
          </div>
          {page.compare.map(([topic, usual, here]) => (
            <div key={topic} role="row" className="grid border-t border-[#0b2b28]/10 max-md:first:border-0 md:grid-cols-[.8fr_1fr_1.2fr]">
              <p role="rowheader" className={`${css.display} px-5 pt-6 text-xl font-semibold md:px-8 md:py-8`}>{topic}</p>
              <p role="cell" className="px-5 py-3 text-lg leading-relaxed text-[#46615d] md:px-8 md:py-8"><span className="font-semibold md:sr-only">Usual way: </span>{usual}</p>
              <p role="cell" className="flex gap-3 bg-[#e3f3ef] px-5 py-5 text-lg leading-snug font-semibold md:px-8 md:py-8"><Check className="mt-0.5 size-5 shrink-0 text-[#0b6560]" strokeWidth={3} aria-hidden="true" /><span><span className="sr-only">With Carezens: </span>{here}</span></p>
            </div>
          ))}
        </div>
      </Panel>

      <Panel id="place" tone="sage" titleId="place-title">
        <Head id="place-title" title={page.placeTitle[0]} accent={page.placeTitle[1]}>Follow what happens at every location.</Head>
        <Place slug={slug} rooms={page.place} label={`A 3D place with ${page.place.length} rooms: ${page.place.map((r) => r.title).join(', ')}.`} />
      </Panel>

      <Panel id="people" tone="amber" titleId="people-title">
        <Head id="people-title" title="Everyone gets" accent="their own screen.">Select a role to work through its part. The other roles respond automatically.</Head>
        <ul className={`grid gap-5 ${page.people.length === 3 ? 'lg:grid-cols-3' : 'md:grid-cols-2'}`}>
          {page.people.map((person) => {
            const picture = pictureOf(page, person.key)
            return (
              <li key={person.key} data-reveal="" className="flex flex-col overflow-hidden rounded-3xl bg-white text-[#10201f] shadow-[0_30px_70px_rgb(90_50_0/.2)] md:rounded-[2rem]">
                <div className="relative h-72 overflow-hidden bg-gradient-to-br from-[#0e554f] to-[#082523] md:h-80">
                  {picture.phone ? <PhoneFrame src={picture.src} sizes="224px" className="absolute top-10 left-1/2 w-56 -translate-x-1/2" /> : <LaptopFrame src={picture.src} sizes="700px" className="absolute top-12 left-6 w-[40rem]" />}
                </div>
                <div className="flex flex-1 flex-col items-start p-6 md:p-8">
                  <p className="font-semibold text-[#0b6560]">{person.name}</p>
                  <h3 className="mt-1 text-2xl leading-tight font-semibold text-balance md:text-3xl">{person.title}</h3>
                  <ul className="mt-4 mb-7 flex flex-col gap-2.5 text-lg">{person.points.map((point) => <li key={point} className="flex gap-3 leading-snug"><Check className="mt-1 size-4.5 shrink-0 text-[#0b6560]" strokeWidth={3} aria-hidden="true" />{point}</li>)}</ul>
                  <LaunchLink slug={slug} as={person.key} className="mt-auto flex h-13 items-center rounded-full bg-[#0b2b28] px-7 font-semibold text-white transition hover:-translate-y-0.5">Open the {person.name.toLowerCase()} view</LaunchLink>
                </div>
              </li>
            )
          })}
        </ul>
      </Panel>

      <Panel id="questions" titleId="questions-title">
        <Head id="questions-title" title="Good questions." accent="Straight answers." />
        <Questions faqs={page.faqs} />
      </Panel>

      <section id="early-access" className={`${css.panel} ${css.silk} ${css.closing} overflow-hidden`} aria-labelledby="now-title">
        <Silk />
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-6 text-center">
          <h2 id="now-title" className="text-[clamp(2.5rem,6.5vw,5.75rem)] leading-[1.02]">{proof} {proofEnd && <em>{proofEnd}</em>}</h2>
          <p className="max-w-2xl text-lg leading-relaxed text-[#d6ece9] md:text-xl">{page.proof.text}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <LaunchLink slug={slug} className="flex h-14 items-center gap-2.5 rounded-full bg-[#f2a541] px-7 text-lg font-semibold text-[#241503] transition hover:-translate-y-0.5"><Power className="size-5" aria-hidden="true" />Launch the workflow</LaunchLink>
            <EarlyAccessLink className="h-14 rounded-full px-7 text-lg font-semibold ring-1 ring-white/35 transition hover:bg-white/10">Join early access</EarlyAccessLink>
          </div>
        </div>
        <nav aria-label="Other workflows" className="mx-auto mt-20 max-w-5xl md:mt-28">
          <h3 className="text-2xl font-semibold">Other workflows</h3>
          <ul className="mt-4 border-t border-white/25">
            {others.map((other) => (
              <li key={other.slug} className="border-b border-white/18">
                <Link href={workflowPath(other.slug)} className="group flex min-h-18 items-center gap-4 py-3 transition-colors hover:text-[#ffc678]">
                  <ServiceIcon slug={other.slug} className="size-6 shrink-0 text-[#7fe8dc]" />
                  <span className="text-lg font-semibold md:w-80">{serviceFor(other.slug).name}</span>
                  <span className="hidden text-[#d6ece9] md:inline">{other.headline}</span>
                  <ArrowRight className="ml-auto size-5 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
          {slug === 'clinic-visit' && <a href={www('/clinic-os')} className="mt-6 inline-flex min-h-11 items-center gap-2 font-semibold text-[#ffc678] hover:underline">See Carezens OS, the system behind the front desk<ArrowRight className="size-4" aria-hidden="true" /></a>}
        </nav>
      </section>
    </>
  )
}
