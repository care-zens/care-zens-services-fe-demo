import Image from 'next/image'
import { ArrowUpRight } from 'lucide-react'
import { LaunchLink } from '@/services/launch-link'
import type { WorkflowPage } from '@/services/shared/page'
import sizes from '@/services/shared/why-sizes.json'

/** The three reasons of one service, each with the real card from the workflow. */
export function Why({ page }: { page: Pick<WorkflowPage, 'slug' | 'why' | 'people'> }) {
  return (
    <ul data-walk="why" className="grid gap-5 lg:grid-cols-3">
      {page.why.map((reason, i) => {
        const [width, height] = (sizes as Record<string, number[][]>)[page.slug][i]
        return (
          <li key={reason.title} data-reveal="" className="flex flex-col overflow-hidden rounded-3xl bg-white shadow-[0_30px_80px_rgb(8_60_56/.12)] md:rounded-[2rem]">
            <div className="flex items-center lg:min-h-76 justify-center bg-gradient-to-br from-[#0e554f] to-[#082523] px-5 py-8 md:px-7">
              <Image src={`/workflows/${page.slug}/screens/why-${i + 1}.webp`} width={width} height={height} sizes="(min-width: 1024px) 380px, 90vw" alt={`From the workflow, with sample data: ${reason.title}`} className="h-auto w-full max-w-90 rounded-2xl shadow-[0_24px_50px_rgb(0_0_0/.35)]" />
            </div>
            <div className="flex flex-1 flex-col items-start p-6 md:p-8">
              <p className="font-semibold text-[#8a5108]">{reason.need}</p>
              <h3 className="mt-1.5 text-2xl leading-tight font-semibold text-balance md:text-[1.75rem]">{reason.title}</h3>
              <p className="mt-3 mb-6 text-lg leading-relaxed text-[#46615d]">{reason.text}</p>
              <LaunchLink slug={page.slug} as={reason.as} className="mt-auto flex min-h-11 items-center gap-1.5 font-semibold text-[#0b6560] underline-offset-4 hover:underline">Open it as {page.people.find((p) => p.key === reason.as)!.name.toLowerCase()}<ArrowUpRight className="size-4.5" aria-hidden="true" /></LaunchLink>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
