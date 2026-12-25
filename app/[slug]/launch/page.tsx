import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, TriangleAlert } from 'lucide-react'
import { ServiceIcon } from '@/components/service-icon'
import { workflowFor, workflowPages, workflowPath, launchPath, notReal, serviceFor } from '@/services'
import { Launcher } from '@/services/shared/launcher'
import { Silk } from '@/services/shared/os'
import css from '@/services/shared/os.module.css'
import { pageMetadata } from '@/lib/seo'

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = false
export const generateStaticParams = () => workflowPages.map(({ slug }) => ({ slug }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const page = workflowFor(slug)
  if (!page) return {}
  // Search engines get the page that explains the service instead.
  return pageMetadata({ title: `Launch ${serviceFor(slug).name}`, description: page.intro, path: launchPath(slug), noIndex: true })
}

export default async function LaunchPage({ params }: Props) {
  const { slug } = await params
  const page = workflowFor(slug)
  if (!page) notFound()
  const { name } = serviceFor(slug)

  return (
    <section data-launch="" className={`${css.silk} min-h-svh`} aria-labelledby="launch-title">
      <Silk />
      <div className="mx-auto flex max-w-7xl flex-col px-5 pt-5 pb-16 md:px-10 md:pt-7 lg:min-h-svh">
        <nav aria-label="Main" className="flex items-center justify-between gap-3">
          <Link href="/" className="flex min-h-11 items-center gap-1.5 text-lg font-bold tracking-tight">
            <Image src="/icon.svg" alt="" width={26} height={26} aria-hidden="true" />
            <span>Care<span className="text-[#7fe8dc]">zens</span></span>
          </Link>
          <Link href={workflowPath(slug)} className="flex min-h-11 items-center gap-2 rounded-full px-4 text-[15px] font-semibold whitespace-nowrap ring-1 max-[340px]:px-3 max-[340px]:text-sm ring-white/28 transition hover:bg-white/10"><ArrowLeft className="size-4" aria-hidden="true" />About<span className="max-[300px]:sr-only"> this service</span></Link>
        </nav>
        <div className="my-auto grid grid-cols-[minmax(0,1fr)] items-center gap-8 pt-8 lg:grid-cols-[1fr_minmax(0,37rem)] lg:gap-16 lg:pt-10">
          <div className="flex flex-col items-start gap-5">
            <p className="flex items-center gap-2 rounded-full bg-white/10 py-1.5 pr-4 pl-3 text-[15px] font-medium text-[#d6ece9]"><ServiceIcon slug={slug} className="size-4.5 text-[#f2a541]" />Launching soon</p>
            <h1 id="launch-title" className="text-[clamp(2.4rem,min(5vw,10vh),4.75rem)] max-[300px]:text-[1.95rem] leading-[1.03]">Launch <em>{name}</em></h1>
            <p className="max-w-lg text-lg leading-relaxed text-[#d6ece9] md:text-xl">{page.intro}</p>
            {notReal[slug] && <p className="flex max-w-xl gap-2.5 text-[15px] leading-relaxed text-[#ffdcae]"><TriangleAlert className="mt-0.5 size-4.5 shrink-0" aria-hidden="true" />{notReal[slug]}</p>}
          </div>
          <Launcher slug={slug} name={name} people={page.people} next={{ href: launchPath(page.next), name: serviceFor(page.next).name }} />
        </div>
      </div>
    </section>
  )
}
