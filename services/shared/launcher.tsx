'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowRight, Loader2, Monitor, MonitorSmartphone, Play, Smartphone, Users } from 'lucide-react'
import type { WorkflowMode, WorkflowPerson } from './page'
import type { ServiceName } from '@/lib/services'
import { loadWorkflow } from './load'
import type { WorkflowStage, Start } from './stage'
import type { Demo } from './types'

const modes: Record<WorkflowMode, { icon: typeof Monitor; name: string; text: string }> = {
  mobile: { icon: Smartphone, name: 'Mobile app', text: 'On a phone' },
  web: { icon: MonitorSmartphone, name: 'Web app', text: 'In the browser' },
  desktop: { icon: Monitor, name: 'Desktop app', text: 'On a computer' },
}

type Props = { slug: string; name: ServiceName; people: WorkflowPerson[]; next: { href: string; name: string } }

/**
 * Choose a device and a role, and the workflow opens on the full screen.
 * The role is in the address, so links can open it directly (/blood/launch#donor) and the back button closes it.
 */
export function Launcher({ slug, name, people, next }: Props) {
  const offered = (['mobile', 'web', 'desktop'] as const).filter((key) => people.some((p) => p.modes.includes(key)))
  const [mode, setMode] = useState<WorkflowMode>('mobile')
  const [start, setStart] = useState<Start | null>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [ready, setReady] = useState<{ Stage: typeof WorkflowStage; demo: Demo<any> } | null>(null)
  const [failed, setFailed] = useState(false)

  const load = useCallback(async () => {
    setFailed(false)
    try {
      const [stage, service] = await Promise.all([import('./stage'), loadWorkflow[slug]()])
      setReady({ Stage: stage.WorkflowStage, demo: service.demo })
    } catch {
      setFailed(true)
    }
  }, [slug])

  useEffect(() => {
    const follow = () => {
      const as = window.location.hash.slice(1)
      const known = as === 'all' || as === 'watch' || people.some((p) => p.key === as)
      setStart((old) => (!known ? null : old?.as === as ? old : { as }))
    }
    // The router writes the address first. The workflow itself loads while the visitor chooses.
    const timer = window.setTimeout(() => {
      follow()
      void load()
    })
    window.addEventListener('popstate', follow)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('popstate', follow)
    }
  }, [people, load])

  // Keyboard users go back to the button they came from.
  const last = useRef('')
  const role = start?.as
  useEffect(() => {
    if (role) last.current = role
    else if (last.current) document.querySelector<HTMLElement>(`[data-start="${last.current}"]`)?.focus({ preventScroll: true })
  }, [role])

  function open(as: string) {
    window.history.pushState({ launched: true }, '', `#${as}`)
    setStart({ as, mode })
    if (failed) void load()
  }
  const close = useCallback(() => {
    setStart(null)
    window.history.replaceState(null, '', window.location.pathname)
  }, [])

  const card = 'group flex min-h-18 items-center gap-3.5 rounded-2xl p-4 text-left transition hover:-translate-y-0.5'
  const arrow = <ArrowRight className="ml-auto size-5 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden="true" />
  return (
    <>
      <div className="flex w-full flex-col gap-7 rounded-3xl bg-white p-5 text-[#10201f] shadow-[0_50px_120px_rgb(0_0_0/.4)] sm:p-8 md:rounded-[2rem]">
        <fieldset>
          <legend className="mb-3 text-lg font-semibold">1. Choose a device</legend>
          <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${offered.length}, minmax(0, 1fr))` }}>
            {offered.map((key) => {
              const { icon: Icon, name: label, text } = modes[key]
              return (
                <button key={key} type="button" aria-pressed={mode === key} onClick={() => setMode(key)} className="flex flex-col items-start gap-2 rounded-2xl p-3.5 text-left ring-1 ring-[#0b2b28]/14 transition ring-inset hover:bg-[#edf6f3] aria-pressed:bg-[#e3f3ef] aria-pressed:ring-2 aria-pressed:ring-[#0b7a75] sm:p-4">
                  <Icon className="size-6 text-[#0b7a75]" aria-hidden="true" />
                  <span><span className="block leading-tight font-semibold">{label}</span><span className="mt-0.5 block text-sm leading-snug text-[#46615d]">{text}</span></span>
                </button>
              )
            })}
          </div>
        </fieldset>
        <div role="group" aria-labelledby="launch-role">
          <p id="launch-role" className="mb-3 text-lg font-semibold">2. Choose a role to open it</p>
          <div className="grid gap-2 sm:grid-cols-2">
            <button type="button" data-start="all" onClick={() => open('all')} className={`${card} bg-[#0b7a75] text-white sm:col-span-2`}>
              <Users className="size-7 shrink-0" aria-hidden="true" />
              <span><span className="block text-lg leading-tight font-semibold">All roles, step by step</span><span className="block text-[15px] leading-snug">Recommended for a first look</span></span>
              {arrow}
            </button>
            {people.map((p) => (
              <button key={p.key} type="button" data-start={p.key} onClick={() => open(p.key)} className={`${card} bg-[#edf6f3] hover:bg-[#dff0eb]`}>
                <span className="leading-tight font-semibold">{p.name}</span>
                {arrow}
              </button>
            ))}
            <button type="button" data-start="watch" onClick={() => open('watch')} className={`${card} bg-[#fdeccf] text-[#4d2d02] hover:bg-[#fbe2b6] ${people.length % 2 ? '' : 'sm:col-span-2'}`}>
              <Play className="size-5 shrink-0 fill-current" aria-hidden="true" />
              <span className="leading-tight font-semibold">Automatic run</span>
              {arrow}
            </button>
          </div>
        </div>
        <p className="text-[15px] text-[#46615d]">Sample data. Nothing is booked, paid or sent.</p>
      </div>

      {start && ready && <ready.Stage key={start.as} demo={ready.demo} name={name} start={start} next={next} onClose={close} />}
      {start && !ready && (
        <div role="status" className="fixed inset-0 z-[80] flex flex-col items-center justify-center gap-4 bg-ink text-ink-foreground">
          {failed ? (
            <>
              <p className="px-6 text-center text-lg">The workflow could not be loaded. Check your connection and try again.</p>
              <div className="flex gap-2">
                <button type="button" onClick={() => void load()} className="h-12 rounded-full bg-accent px-6 font-semibold text-accent-foreground">Try again</button>
                <button type="button" onClick={close} className="h-12 rounded-full bg-white/15 px-6 font-semibold">Close</button>
              </div>
            </>
          ) : (
            <><Loader2 className="size-9 animate-spin text-accent" aria-hidden="true" /><p className="text-lg font-medium">Opening the workflow</p></>
          )}
        </div>
      )}
    </>
  )
}
