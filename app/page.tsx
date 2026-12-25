import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Check, Eye, Link2, Power, ReceiptText, UserCheck } from 'lucide-react'
import { EarlyAccessLink } from '@/components/early-access'
import { faqJsonLd } from '@/lib/faq'
import { JsonLd } from '@/components/json-ld'
import { ServiceIcon } from '@/components/service-icon'
import { FilmFigure } from '@/components/film-figure'
import { LaunchLink } from '@/services/launch-link'
import { workflowFor, workflowPages, workflowPath, serviceFor } from '@/services'
import { LaptopFrame, PhoneFrame } from '@/services/shared/frames'
import { Bar, Say, Silk, Walk, type Sentence } from '@/services/shared/os'
import css from '@/services/shared/os.module.css'
import { screenOf } from '@/services/shared/page'
import { heroShot, Head, Panel, Questions, Tilted } from '@/services/shared/parts'
import { VideoShowcase, type ShowItem } from '@/services/shared/showcase'
import { osUrl, www } from '@/lib/site'
import type { Faq } from '@/lib/faq'
import { tour } from '@/lib/film'
import { filmJsonLd, pageJsonLd, pageMetadata, siteJsonLd } from '@/lib/seo'

const pageTitle = 'Carezens services: see how each one works'
const pageDescription = 'Clickable workflows of seven services: video and clinic visits, home visits, ambulances, blood, medicines and Carezens OS. Sample data, no sign-up.'

export const metadata: Metadata = {
  ...pageMetadata({ title: pageTitle, description: pageDescription, path: '/', socialTitle: pageTitle }),
  // The brand is already in this title.
  title: { absolute: pageTitle },
}

const short: Record<string, string> = { 'video-consultation': 'Video visit', 'clinic-visit': 'Clinic visit', 'doctor-home-visit': 'Home visit', 'ambulance-booking': 'Ambulance', blood: 'Blood', medicines: 'Medicines' }
const items: ShowItem[] = workflowPages.map((page) => ({
  slug: page.slug,
  name: serviceFor(page.slug).name,
  short: short[page.slug],
  headline: page.headline,
  seconds: page.seconds,
  parts: page.chapters.map((c, i) => ({ label: c.title, at: page.marks[i] })),
}))
// The last sentences are not typed by themselves, but the box understands them.
const sentences: Sentence[] = [0, 1, 2].flatMap((n) => workflowPages.map((page) => ({ ...page.say[n], slug: page.slug })))

const links: [string, string][] = [['services', 'Services'], ['why', 'Why Carezens'], ['together', 'Together'], ['videos', 'Films'], ['os', 'Carezens OS'], ['questions', 'Questions']]
const stops = [
  { at: 'say', title: 'Say what you need', text: 'Type a sentence, then choose “Run”. The right workflow opens at that point.' },
  { at: 'services', title: 'Six working workflows', text: 'Launch any service in a new tab, or read about it first.' },
  { at: 'film', title: 'Watch the films', text: 'Select a chapter to go to that moment.' },
]
/** Card colours, in the order of the services. */
const tones = ['bg-[#0b7a75] text-white', 'bg-[#082523] text-white', 'bg-[#f2a541] text-[#241503]', 'bg-[#082523] text-white', 'bg-[#f2a541] text-[#241503]', 'bg-[#0b7a75] text-white']

/** One prescription on its way through four people. */
const relay: { who: string; title: string; text: string; slug: string; shot: number; side: 'a' | 'b' }[] = [
  { who: 'The doctor', title: 'signs it once', text: 'After the call, checked against the patient’s allergies.', slug: 'video-consultation', shot: 4, side: 'b' },
  { who: 'Riya', title: 'has it at once', text: 'It is on her phone in the same second.', slug: 'video-consultation', shot: 5, side: 'a' },
  { who: 'The pharmacist', title: 'checks each item', text: 'The same prescription, already typed.', slug: 'medicines', shot: 2, side: 'b' },
  { who: 'Riya', title: 'approves the price', text: 'Every item and the delivery fee are listed.', slug: 'medicines', shot: 3, side: 'a' },
  { who: 'The delivery person', title: 'closes it with a code', text: 'The bag reaches the right person.', slug: 'medicines', shot: 5, side: 'b' },
]

/** What is the same in every service. */
const promises = [
  { icon: Link2, title: 'Six services, one family record', text: 'The prescription from a video visit is already at the pharmacy step. You never start from zero.' },
  { icon: ReceiptText, title: 'The price comes first', text: 'You see the full fee or the estimate before you agree, in every service that has one.' },
  { icon: UserCheck, title: 'You decide what is shared', text: 'A history, an address or a phone number opens only after a yes.' },
  { icon: Eye, title: 'Both sides see the same thing', text: 'When one person acts, the other screen changes at once. Nobody has to call and ask.' },
]

const faqs: Faq[] = [
  { question: 'Are these the real services?', answer: 'No. They are previews with sample data. Nothing is booked, paid, ordered or sent. Carezens is launching soon, and early access tells you when a service reaches your area.' },
  { question: 'Do I need an account?', answer: 'No. Every workflow opens at once. We never ask for your name, number, address, camera or location in a workflow.' },
  { question: 'Can I see the doctor’s and the driver’s side as well?', answer: 'Yes. In each workflow you can work through all roles, take one role while the others respond automatically, or run it from start to finish.' },
  { question: 'Do the workflows work on a phone?', answer: 'Yes. They work in the browser of a phone, a tablet and a computer. On a large screen you see two people’s screens side by side.' },
  { question: 'I need help right now. Can I use this?', answer: 'No. In an emergency, call your local emergency number or go to the nearest hospital. No ambulance, blood or doctor can be requested through this website.' },
]

export default function TryIndexPage() {
  return (
    <>
      <JsonLd data={[...siteJsonLd, ...pageJsonLd({ type: 'CollectionPage', name: pageTitle, description: pageDescription, path: '/', crumb: 'Workflows' }), filmJsonLd(tour), faqJsonLd(faqs)]} />
      <Bar badge="Workflows" links={links} />

      <section className={`${css.silk} overflow-hidden pb-16 md:pb-24`} aria-labelledby="try-title">
        <Silk />
        <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-8 lg:min-h-[min(56rem,100svh)] lg:grid-cols-[minmax(0,38rem)_1fr] lg:gap-10 lg:pl-[max(2.5rem,calc((100%-82rem)/2))]">
          <div className="z-10 flex flex-col items-start gap-5 px-5 pt-28 md:px-10 md:pt-36 lg:px-0 lg:py-32">
            <p className="rounded-full bg-white/10 px-4 py-1.5 text-[15px] font-medium text-[#d6ece9]">Launching soon. Sample data, no sign-up</p>
            <h1 id="try-title" className="text-[clamp(2.8rem,min(6vw,11vh),5.75rem)] leading-none">See both sides <em>of care.</em></h1>
            <p className="max-w-lg text-lg leading-relaxed text-[#d6ece9] md:text-xl">See how patients, doctors, drivers and pharmacists work together. An action on one screen updates every other screen at once.</p>
            <Say sentences={sentences} label="Tell the workflow what you need">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <a href="#services" className="flex h-13 items-center gap-2.5 rounded-full bg-[#f2a541] px-6 text-[17px] font-semibold text-[#241503] transition hover:-translate-y-0.5"><Power className="size-4.5" aria-hidden="true" />Launch a service</a>
                <Walk stops={stops} className="flex h-13 items-center gap-2 text-[17px] font-semibold underline-offset-4 hover:underline" />
              </div>
            </Say>
          </div>
          <Tilted shot={heroShot(workflowPages[0])} label="Two real screens of the video visit workflow." />
        </div>
      </section>

      <Panel id="services" tone="white" titleId="services-title">
        <Head id="services-title" title="Six services." accent="Every one fully connected.">Launch a service to open it in a new tab. Choose a device and a role, and every control works.</Head>
        <ul data-walk="services" className="grid gap-5 md:grid-cols-2">
          {workflowPages.map((page, i) => {
            const shot = heroShot(page)
            return (
              <li key={page.slug} data-reveal="">
                <article className={`group flex h-full flex-col overflow-hidden rounded-3xl md:rounded-[2rem] ${tones[i]}`}>
                  <span className="flex flex-1 flex-col items-start p-6 md:p-9">
                    <span className="flex items-center gap-2 font-semibold opacity-85"><ServiceIcon slug={page.slug} className="size-5" />{serviceFor(page.slug).name}</span>
                    <h3 className="mt-3 text-3xl leading-[1.08] font-semibold text-balance md:text-[2.6rem]">{page.headline}</h3>
                    <span className="mt-4 text-lg opacity-85">Roles: {page.people.map((p) => p.name.toLowerCase()).join(', ')}</span>
                    <span className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
                      <LaunchLink slug={page.slug} name={serviceFor(page.slug).name} className={`flex h-13 items-center gap-2.5 rounded-full px-6 text-lg font-semibold transition hover:-translate-y-0.5 ${tones[i].includes('f2a541') ? 'bg-[#0b2b28] text-white' : 'bg-[#f2a541] text-[#241503]'}`}><Power className="size-5" aria-hidden="true" />Launch</LaunchLink>
                      <Link href={workflowPath(page.slug)} aria-label={`About ${serviceFor(page.slug).name}`} className="flex min-h-11 items-center gap-2 text-lg font-semibold underline-offset-4 hover:underline">About this service<ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden="true" /></Link>
                    </span>
                  </span>
                  <span className="relative block h-72 overflow-hidden md:h-80">
                    {shot.bPhone ? (
                      <><PhoneFrame src={shot.a} sizes="224px" className="absolute top-8 left-[12%] w-52 -rotate-3" /><PhoneFrame src={shot.b} sizes="224px" className="absolute top-3 left-[50%] w-52 rotate-3" /></>
                    ) : (
                      <><LaptopFrame src={shot.b} sizes="640px" className="absolute top-3 left-[18%] w-[38rem] transition-transform duration-500 group-hover:-translate-y-2" /><PhoneFrame src={shot.a} sizes="160px" className="absolute top-16 left-[6%] w-40" /></>
                    )}
                  </span>
                </article>
              </li>
            )
          })}
        </ul>
      </Panel>

      <Panel id="why" titleId="why-title">
        <Head id="why-title" title="Why choose" accent="Carezens?">We looked at the moments when care usually goes wrong, and built something for each of them. Every feature here works in the workflows.</Head>
        <ul className="grid gap-x-8 gap-y-10 sm:grid-cols-2 xl:grid-cols-4">
          {promises.map(({ icon: Icon, title, text }) => (
            <li key={title} data-reveal="" className="border-t-2 border-[#0b2b28] pt-5">
              <Icon className="size-7 text-[#0b6560]" aria-hidden="true" />
              <h3 className="mt-4 text-2xl leading-tight font-semibold text-balance">{title}</h3>
              <p className="mt-2 text-lg leading-relaxed text-[#46615d]">{text}</p>
            </li>
          ))}
        </ul>
        <ul className="mt-14 grid gap-5 md:mt-20 md:grid-cols-2 xl:grid-cols-3">
          {workflowPages.map((page) => (
            <li key={page.slug} data-reveal="" className="flex flex-col rounded-3xl bg-white p-6 shadow-[0_30px_80px_rgb(8_60_56/.1)] md:p-8">
              <h3 className="flex items-center gap-2.5 text-xl font-semibold"><ServiceIcon slug={page.slug} className="size-6 text-[#0b6560]" />{serviceFor(page.slug).name}</h3>
              <ul className="mt-5 mb-6 flex flex-col gap-3 text-lg">{page.why.map((reason) => <li key={reason.short} className="flex gap-3 leading-snug"><Check className="mt-1 size-4.5 shrink-0 text-[#0b6560]" strokeWidth={3} aria-hidden="true" />{reason.short}</li>)}</ul>
              <Link href={`${workflowPath(page.slug)}#why`} aria-label={`See why, for ${serviceFor(page.slug).name}`} className="mt-auto flex min-h-11 items-center gap-2 font-semibold text-[#0b6560] underline-offset-4 hover:underline">See why<ArrowRight className="size-4.5" aria-hidden="true" /></Link>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel id="together" tone="sage" titleId="relay-title">
        <Head id="relay-title" title="One prescription." accent="Nothing typed twice.">This is how the services work together. Follow one prescription from the doctor to the front door.</Head>
        <ol className="-mx-5 flex snap-x snap-mandatory [scrollbar-width:none] gap-5 overflow-x-auto px-5 pb-4 xl:mx-0 xl:grid xl:grid-cols-5 xl:px-0" tabIndex={0} aria-label="The way of one prescription">
          {relay.map((r, i) => {
            const computer = r.side === 'b' && !workflowFor(r.slug)!.chapters[r.shot - 1].bPhone
            return (
              <li key={i} className="w-64 shrink-0 snap-center xl:w-auto">
                <div className="relative h-80 overflow-hidden rounded-3xl bg-gradient-to-br from-[#0e554f] to-[#082523]">
                  {computer ? <LaptopFrame src={screenOf(r.slug, r.shot, 'b')} sizes="544px" className="absolute top-14 left-2 w-[34rem]" /> : <PhoneFrame src={screenOf(r.slug, r.shot, r.side)} sizes="176px" className="absolute top-8 left-1/2 w-44 -translate-x-1/2" />}
                </div>
                <div className="mt-5 border-t-2 border-[#0b2b28] pt-4">
                  <span className={`${css.display} font-semibold text-[#0b6560]`} aria-hidden="true">0{i + 1}</span>
                  <h3 className="mt-1 text-xl leading-snug font-semibold"><span className="block text-[#0b6560]">{r.who}</span>{r.title}</h3>
                  <p className="mt-2 leading-relaxed text-[#46615d]">{r.text}</p>
                </div>
              </li>
            )
          })}
        </ol>
      </Panel>

      <Panel id="videos" tone="dark" titleId="videos-title">
        <Head id="videos-title" title="See it work" accent="in under a minute.">The workflows themselves, recorded from the first step to the last. Select a chapter to go to it.</Head>
        <VideoShowcase items={items} />
      </Panel>

      <Panel id="os" tone="teal" titleId="os-title">
        <Head id="os-title" title="The seventh service" accent="runs the whole clinic.">Carezens OS has appointments, records, billing, stock and staff in one place. The full preview opens in a new tab.</Head>
        <div className="flex flex-wrap gap-3">
          <a href={osUrl} target="_blank" rel="noopener" className="flex h-14 items-center gap-2 rounded-full bg-[#f2a541] px-7 text-lg font-semibold text-[#241503] transition hover:-translate-y-0.5">Open Carezens OS<ArrowUpRight className="size-5" aria-hidden="true" /><span className="sr-only">(opens in a new tab)</span></a>
          <a href={www('/clinic-os')} className="flex h-14 items-center rounded-full px-6 text-lg font-semibold ring-1 ring-white/40 transition hover:bg-white/10">Read about it</a>
        </div>
        <div data-reveal="" className="mt-10 overflow-hidden rounded-2xl shadow-[0_50px_110px_rgb(2_40_37/.5)] ring-1 ring-white/30 md:mt-14 md:rounded-3xl"><Image src="/images/carezens-os-desktop.webp" alt="The Carezens OS overview of a clinic, with sample data" width={1800} height={1125} sizes="(min-width: 1400px) 1312px, 100vw" className="w-full" /></div>
      </Panel>

      <Panel id="idea" tone="white" titleId="tour-title">
        <Head id="tour-title" title="The whole idea," accent="animated.">A short film about how seven services become one place for a family’s care.</Head>
        <div data-reveal=""><FilmFigure film={tour} /></div>
      </Panel>

      <Panel id="questions" titleId="questions-title">
        <Head id="questions-title" title="Before" accent="you start." />
        <Questions faqs={faqs} />
      </Panel>

      <section id="early-access" className={`${css.panel} ${css.silk} ${css.closing} overflow-hidden`} aria-labelledby="now-title">
        <Silk />
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-6 py-6 text-center md:py-14">
          <h2 id="now-title" className="text-[clamp(2.5rem,6.5vw,5.75rem)] leading-[1.02]">Be there <em>when it opens.</em></h2>
          <p className="max-w-2xl text-lg leading-relaxed text-[#d6ece9] md:text-xl">Carezens is launching soon. Join early access, and we will tell you when a service reaches your area.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <EarlyAccessLink className="h-14 rounded-full bg-[#f2a541] px-7 text-lg font-semibold text-[#241503] transition hover:-translate-y-0.5">Join early access</EarlyAccessLink>
            <a href="#services" className="flex h-14 items-center rounded-full px-7 text-lg font-semibold ring-1 ring-white/35 transition hover:bg-white/10">Launch a service</a>
          </div>
        </div>
      </section>
    </>
  )
}
