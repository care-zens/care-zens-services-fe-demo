'use client'

import { useCallback, useEffect, useMemo, useRef, useState, useLayoutEffect, type CSSProperties, type FormEvent, type PointerEvent, type ReactNode, type RefObject } from 'react'
import Link from 'next/link'
import {
  ArrowRight, BatteryFull, Command, Eye, Hand, History, Lock, Maximize2, Minus, Monitor, MonitorSmartphone, Pause, Play, RotateCcw, Signal, Smartphone, Sparkles, Square, Users, Wifi, X,
} from 'lucide-react'
import { earlyAccessUrl } from '@/lib/site'
import type { ServiceName } from '@/lib/services'
import type { Api, Demo, Mode, RoleDef } from './types'
import { Face } from './ui'
import css from './try.module.css'

/** `all`: the visitor plays everyone. `watch`: the story plays itself. A role key: the others answer by themselves. */
export type Start = { as: string; mode?: Mode }
type Log = { id: number; from: string; to: string; text: string }

const modeNames: Record<Mode, [string, typeof Monitor]> = { mobile: ['Mobile', Smartphone], web: ['Web', MonitorSmartphone], desktop: ['Desktop', Monitor] }
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

function useWidth() {
  const [width, setWidth] = useState(() => window.innerWidth)
  useEffect(() => {
    const measure = () => setWidth(window.innerWidth)
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])
  return width
}

type Props = {
  // Each demo has its own sample data type; the stage only passes it through.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  demo: Demo<any>
  name: ServiceName
  start: Start
  next: { href: string; name: string }
  onClose: () => void
}

export function WorkflowStage({ demo, name, start, next, onClose }: Props) {
  const { roles, steps } = demo
  const customer = roles[0].key
  const roleOf = (key: string) => roles.find((r) => r.key === key)!
  const box = useRef<HTMLDialogElement>(null)
  const width = useWidth()
  const wide = width >= 1024
  // On a phone, held either way, the app fills the screen instead of sitting in a drawn phone.
  const bare = width < 640 || (window.innerHeight < 520 && !wide)
  const isRole = roles.some((r) => r.key === start.as)

  const [s, setS] = useState(demo.seed)
  const [as, setAs] = useState(start.as)
  const [paused, setPaused] = useState(false)
  const [focus, setFocus] = useState(isRole ? start.as : customer)
  const [side, setSide] = useState(isRole && start.as !== customer ? start.as : roles[1].key)
  const [modes, setModes] = useState<Record<string, Mode>>(() => Object.fromEntries(roles.map((r) => [r.key, start.mode && r.modes.includes(start.mode) ? start.mode : r.modes[0]])))
  const [apps, setApps] = useState<Record<string, { key: string; n: number }>>(() => Object.fromEntries(roles.map((r) => [r.key, { key: r.apps[0].key, n: 0 }])))
  const [log, setLog] = useState<Log[]>([])
  const [news, setNews] = useState<Record<string, number>>({})
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null)
  const [activity, setActivity] = useState(false)
  const [guide, setGuide] = useState(true)
  const [ended, setEnded] = useState(false)
  const [round, setRound] = useState(0)
  const [hand, setHand] = useState<{ x: number; y: number; press: boolean } | null>(null)

  const count = useRef(0)

  const found = steps.findIndex((step) => !step.done(s))
  const index = found < 0 ? steps.length : found
  const step = steps[index]
  const finished = !step
  const plays = Boolean(step) && !paused && (as === 'watch' || (as !== 'all' && step.role !== as))

  useEffect(() => {
    const el = box.current
    if (!el) return
    el.showModal()
    const { overflow } = document.documentElement.style
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = overflow
      el.close()
    }
  }, [])

  const show = useCallback(
    (role: string) => {
      setFocus(role)
      if (role !== customer) setSide(role)
      setNews((old) => ({ ...old, [role]: 0 }))
    },
    [customer],
  )
  const open = useCallback(
    (role: string, app: string) => {
      show(role)
      setApps((old) => ({ ...old, [role]: { key: app, n: old[role].n + 1 } }))
    },
    [show],
  )

  const api: Api<unknown> = useMemo(
    () => ({
      s,
      set: (change) =>
        setS((old: unknown) => {
          const draft = structuredClone(old)
          change(draft)
          return draft
        }),
      send: (from, to, text) => {
        const id = ++count.current
        setLog((old) => [{ id, from, to, text }, ...old].slice(0, 40))
        setNews((old) => ({ ...old, [to]: (old[to] ?? 0) + 1 }))
      },
      open,
    }),
    [s, open],
  )

  // Things that move by themselves, such as a car on the map.
  const live = demo.live?.(s) ?? false
  useEffect(() => {
    if (!live || !demo.tick) return
    const { tick } = demo
    const timer = setInterval(
      () =>
        setS((old: unknown) => {
          const draft = structuredClone(old)
          tick(draft)
          return draft
        }),
      1000,
    )
    return () => clearInterval(timer)
  }, [live, demo])

  // The guide moves to the person and the screen of the next step.
  const calm = useRef(true)
  useEffect(() => {
    if (!guide || !step) return
    const timer = setTimeout(() => open(step.role, step.app), calm.current ? 0 : 750)
    calm.current = false
    return () => clearTimeout(timer)
  }, [index, guide, step, open, round])

  const target = useCallback(() => (step ? box.current?.querySelector<HTMLElement>(`[data-role="${step.role}"] [data-g="${step.at}"]`) : null), [step])

  // Marks the next button and keeps it in view.
  useEffect(() => {
    let marked: HTMLElement | null = null
    let looks = 0
    const mark = () => {
      const el = guide && !finished ? (target() ?? null) : null
      // The screen can still be moving when the button appears, so look a few more times.
      if (el === marked && (!el || (el.hasAttribute('data-next') && ++looks > 8))) return
      if (el !== marked) {
        marked?.removeAttribute('data-next')
        looks = 0
      }
      marked = el
      if (!el) return
      el.setAttribute('data-next', '')
      const box = el.closest<HTMLElement>('[data-scroll]')
      if (!box) return
      const a = el.getBoundingClientRect()
      const b = box.getBoundingClientRect()
      if (a.top < b.top + 12 || a.bottom > b.bottom - 16) box.scrollTo({ top: box.scrollTop + a.top - b.top - box.clientHeight / 2 + a.height / 2, behavior: 'smooth' })
    }
    const timer = setInterval(mark, 150)
    return () => {
      clearInterval(timer)
      marked?.removeAttribute('data-next')
    }
  }, [target, guide, finished])

  /** Moves the hand to the next button and presses it, as a person would. */
  const act = useCallback(
    async (alive: () => boolean) => {
      if (!step) return
      open(step.role, step.app)
      let el: HTMLElement | null | undefined
      for (let i = 0; i < 30 && alive(); i++) {
        await wait(120)
        el = target()
        if (el && !(el as HTMLButtonElement).disabled) break
      }
      await wait(550)
      if (!alive() || !el?.isConnected) return
      const at = el.getBoundingClientRect()
      const place = { x: at.left + Math.min(at.width * 0.6, at.width - 14), y: at.top + at.height * 0.6 }
      setHand({ ...place, press: false })
      await wait(850)
      if (!alive()) return
      setHand({ ...place, press: true })
      await wait(180)
      if (!alive()) return
      el.click()
      await wait(250)
      setHand((old) => old && { ...old, press: false })
    },
    [open, step, target],
  )
  const actNow = useRef(act)
  useEffect(() => {
    actNow.current = act
  }, [act])
  useEffect(() => {
    if (!plays) {
      const timer = setTimeout(() => setHand(null), 500)
      return () => clearTimeout(timer)
    }
    let alive = true
    // Time to read the sentence first.
    const timer = setTimeout(() => void actNow.current(() => alive), as === 'watch' ? 1700 : 1000)
    return () => {
      alive = false
      clearTimeout(timer)
    }
  }, [index, plays, as, round])

  function restart(how = as) {
    setS(demo.seed())
    setAs(how)
    setPaused(false)
    setGuide(true)
    setEnded(false)
    setLog([])
    setNews({})
    setApps(Object.fromEntries(roles.map((r) => [r.key, { key: r.apps[0].key, n: 0 }])))
    calm.current = true
    setRound((n) => n + 1)
  }
  function choose(how: string) {
    setAs(how)
    setPaused(false)
    setGuide(true)
    if (roles.some((r) => r.key === how)) show(how)
  }

  // On a phone the row of people can be wider than the screen.
  useEffect(() => {
    const tab = box.current?.querySelector<HTMLElement>(`[data-role="${focus}"]`)
    const row = tab?.parentElement
    if (tab && row) row.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2, behavior: 'smooth' })
  }, [focus])

  const say = (text: string) => setToast({ id: ++count.current, text })
  const packet = log[0]
  const shown = wide ? [customer, side] : [focus]
  const focused = roleOf(focus)

  const frame = (role: RoleDef<unknown>) => {
    const mode = modes[role.key]
    const props = { role, api, app: apps[role.key], pick: (app: string) => open(role.key, app), service: name }
    const key = `${role.key}-${mode}-${round}`
    if (bare) return <Phone key={key} {...props} bare />
    if (mode === 'mobile') return <Phone key={key} {...props} />
    return <Computer key={key} {...props} mode={mode} plain={role.key === customer} commands={demo.commands} say={say} />
  }

  return (
    <Shell box={box} label={`${name}: interactive workflow with sample data`} onClose={onClose}>
      <div className={"flex h-dvh flex-col"}>
        <header className="flex shrink-0 items-center gap-2 px-3 pt-[max(.5rem,env(safe-area-inset-top))] pb-2 sm:px-5 short:py-1">
          <p className="mr-1 hidden min-w-0 flex-col leading-tight lg:flex">
            <span className="truncate text-sm font-semibold">{name}</span>
            <span className="text-xs text-[#f6c27a]">Sample data</span>
          </p>
          <div className="flex min-w-0 flex-1 gap-1 overflow-x-auto rounded-2xl bg-white/8 p-1 [scrollbar-width:none] sm:flex-none lg:mx-auto" role="group" aria-label="Whose screen">
            {roles.map((role) => {
              const Icon = role.icon
              const on = wide ? shown.includes(role.key) : focus === role.key
              const waiting = !on && (news[role.key] ?? 0) > 0
              return (
                <button key={role.key} type="button" data-role={role.key} aria-pressed={on} onClick={() => show(role.key)} className={`relative flex h-11 shrink-0 items-center gap-2 rounded-xl px-3 text-sm font-semibold transition ${on ? 'bg-white text-[#07413d]' : 'text-white/85 hover:bg-white/12'}`}>
                  <Icon className="size-4.5" aria-hidden="true" />
                  {role.name}
                  {waiting && <span className="size-2.5 rounded-full bg-[#f2a541]"><span className="sr-only">New</span></span>}
                </button>
              )
            })}
          </div>
          <div className="ml-auto flex shrink-0 items-center gap-1 lg:ml-0">
            {focused.modes.length > 1 && (
              <div className="mr-1 hidden gap-1 rounded-2xl bg-white/8 p-1 md:flex" role="group" aria-label={`Show the ${focused.name.toLowerCase()} on`}>
                {focused.modes.map((mode) => {
                  const [label, Icon] = modeNames[mode]
                  return (
                    <button key={mode} type="button" aria-pressed={modes[focus] === mode} title={`${focused.name}: ${label.toLowerCase()}`} onClick={() => setModes({ ...modes, [focus]: mode })} className={`flex h-11 items-center gap-1.5 rounded-xl px-2.5 text-[13px] font-medium ${modes[focus] === mode ? 'bg-white/90 text-[#07413d]' : 'text-white/80 hover:bg-white/12'}`}>
                      <Icon className="size-4" aria-hidden="true" />
                      <span className="max-xl:sr-only">{label}</span>
                    </button>
                  )
                })}
              </div>
            )}
            <Tool label={activity ? 'Hide the activity list' : 'Show the activity list'} onClick={() => setActivity(!activity)} icon={History} />
            <Tool label="Start again" onClick={() => restart()} icon={RotateCcw} />
            <Tool label="Close the workflow" onClick={onClose} icon={X} />
          </div>
        </header>

        <div className="relative flex min-h-0 flex-1 items-stretch justify-center gap-5 px-0 sm:px-5 xl:gap-9">
          {shown.map((key) => (
            <div key={key} data-role={key} className={`flex min-h-0 min-w-0 flex-col ${modes[key] === 'mobile' && !bare ? 'shrink-0 justify-center' : 'flex-1'} ${wide ? 'max-w-5xl' : ''}`}>
              {wide && (
                <p className={`mb-1.5 flex items-center justify-center gap-2 text-[13px] font-medium transition ${focus === key ? 'text-white' : 'text-white/65'}`}>
                  <Face name={roleOf(key).who} size={22} />
                  {roleOf(key).who} · {roleOf(key).name}
                </p>
              )}
              {frame(roleOf(key))}
            </div>
          ))}

          {packet && (
            <p
              key={packet.id}
              aria-hidden="true"
              style={{ '--from': wide ? (packet.from === customer ? '-24vw' : '20vw') : '0px', '--to': wide ? (packet.to === customer ? '-26vw' : '20vw') : '0px' } as CSSProperties}
              className={`${css.packet} pointer-events-none absolute top-[42%] left-1/2 z-40 flex max-w-72 items-center gap-2 rounded-full bg-[#f2a541] px-4 py-2.5 text-center text-sm font-semibold text-[#2b1a02] shadow-[0_0_50px_rgb(242_165_65/.7)] max-lg:hidden`}
            >
              <Sparkles className="size-4 shrink-0" />
              {packet.text}
            </p>
          )}
          <div className="pointer-events-none absolute inset-x-0 top-2 z-50 flex justify-center px-4" aria-live="polite">
            {toast ? (
              <p key={toast.id} className={`${css.toast} rounded-2xl bg-[#082523] px-4 py-3 text-sm font-medium shadow-2xl ring-1 ring-white/25`}>{toast.text}</p>
            ) : (
              packet && !wide && <p key={packet.id} className={`${css.toast} rounded-2xl bg-[#082523] px-4 py-3 text-sm font-medium shadow-2xl ring-1 ring-white/25`}>{packet.text}</p>
            )}
          </div>

          {activity && (
            <aside aria-label="Activity" className="absolute inset-y-0 right-0 z-50 flex w-80 max-w-full flex-col gap-3 overflow-y-auto rounded-l-3xl bg-white p-5 text-[#10201f] shadow-2xl">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-semibold">Who did what</h3>
                  <p className="text-[13px] text-[#5d6b6a]">Every step between people is written down.</p>
                </div>
                <button type="button" aria-label="Hide the activity list" onClick={() => setActivity(false)} className="-mt-2 -mr-2 flex size-11 items-center justify-center rounded-full hover:bg-black/5"><X className="size-5" /></button>
              </div>
              {log.length === 0 && <p className="text-sm text-[#5d6b6a]">No activity yet. Start with the highlighted button.</p>}
              <ol className="flex flex-col gap-3">
                {log.map((entry) => (
                  <li key={entry.id} className="border-l-2 border-[#0b7a75] pl-3 text-sm">
                    <p className="font-semibold">{entry.text}</p>
                    <p className="text-[13px] text-[#5d6b6a]">{roleOf(entry.from).name} to {roleOf(entry.to).name.toLowerCase()}</p>
                  </li>
                ))}
              </ol>
            </aside>
          )}
        </div>

        <footer className="relative z-10 shrink-0 px-2 pt-2 pb-[max(.5rem,env(safe-area-inset-bottom))] sm:px-5 sm:pb-4 short:pt-1 short:pb-1">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl bg-white p-2.5 pl-4 text-[#10201f] shadow-2xl max-[340px]:gap-x-2 max-[340px]:pl-2.5 sm:flex-nowrap short:flex-nowrap short:py-1.5">
            {finished || !guide ? (
              <>
                <p className="min-w-0 flex-1 text-sm font-medium">{finished ? 'Workflow complete. Every screen stays open to explore.' : 'Free exploration. Every control works with sample data.'}</p>
                <button type="button" onClick={() => (finished ? restart() : setGuide(true))} className="flex h-11 items-center gap-2 rounded-xl bg-[#0b7a75] px-4 text-sm font-semibold text-white">
                  {finished ? 'Run again' : 'Show the next step'}
                </button>
              </>
            ) : (
              <>
                <div className="min-w-0 flex-1 basis-full sm:basis-0 short:basis-0" aria-live="polite">
                  <p className="flex items-center gap-2 text-[13px] font-semibold text-[#0b6560]">
                    <span className="rounded-md bg-[#fdeccf] px-1.5 py-0.5 text-[#7e4804]">{roleOf(step.role).name}</span>
                    Step {index + 1} of {steps.length}
                  </p>
                  <p className="mt-0.5 text-[15px] leading-snug font-medium max-[340px]:text-sm short:text-[13px]">{step.say}</p>
                  <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-black/8" aria-hidden="true">
                    <span className="block h-full rounded-full bg-gradient-to-r from-[#0b7a75] to-[#f2a541] transition-[width] duration-700" style={{ width: `${(index / steps.length) * 100}%` }} />
                  </span>
                </div>
                {as === 'watch' ? (
                  <>
                    <button type="button" onClick={() => setPaused(!paused)} className="flex h-11 items-center gap-2 rounded-xl bg-[#e4f2f1] px-4 text-sm font-semibold text-[#08605c]">
                      {paused ? <Play className="size-4 fill-current" aria-hidden="true" /> : <Pause className="size-4 fill-current" aria-hidden="true" />}
                      {paused ? 'Continue' : 'Pause'}
                    </button>
                    <button type="button" onClick={() => choose('all')} className="flex h-11 items-center gap-2 rounded-xl bg-[#0b7a75] px-4 text-sm font-semibold text-white">
                      <Hand className="size-4" aria-hidden="true" />
                      Take control
                    </button>
                  </>
                ) : (
                  <>
                    <label className="relative flex h-11 min-w-0 items-center gap-2 rounded-xl bg-[#f0f5f5] pl-3 text-sm font-semibold max-sm:flex-1 short:max-sm:flex-none">
                      <Users className="size-4 shrink-0" aria-hidden="true" />
                      <span className="sr-only">Role</span>
                      <select value={as} onChange={(event) => choose(event.target.value)} className="h-full min-w-0 flex-1 cursor-pointer rounded-xl bg-transparent pr-2">
                        <option value="all">All roles</option>
                        {roles.map((r) => <option key={r.key} value={r.key}>{r.name} only</option>)}
                        <option value="watch">Automatic run</option>
                      </select>
                    </label>
                    <button type="button" disabled={plays} onClick={() => void act(() => true)} className="flex h-11 shrink-0 items-center gap-2 rounded-xl bg-[#0b7a75] px-4 text-sm font-semibold whitespace-nowrap text-white disabled:opacity-50 max-[340px]:px-3">
                      <Play className="size-4 fill-current" aria-hidden="true" />
                      Next step
                    </button>
                    <button type="button" onClick={() => setGuide(false)} className="hidden h-11 items-center gap-2 rounded-xl px-3 text-sm font-medium text-[#3a4a49] hover:bg-black/5 md:flex">
                      <Eye className="size-4" aria-hidden="true" />
                      Explore
                    </button>
                  </>
                )}
              </>
            )}
          </div>
        </footer>
      </div>

      {hand && (
        <span aria-hidden="true" className={`${css.hand} pointer-events-none fixed z-[70]`} style={{ left: hand.x, top: hand.y }}>
          <span className={`block ${hand.press ? css.press : ''}`}>
            <svg width="30" height="34" viewBox="0 0 30 34" className="drop-shadow-[0_4px_8px_rgb(0_0_0/.45)]"><path d="M3 2l21 14-9.3 1.7L20 29l-4.6 2.1-5.2-11.2L3 26.5z" fill="#fff" stroke="#082523" strokeWidth="2" strokeLinejoin="round" /></svg>
          </span>
        </span>
      )}

      {finished && !ended && (
        <div className="absolute inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#061c1b]/75 p-4 backdrop-blur-sm">
          <div role="group" aria-label="Workflow complete" className="animate-dialog flex w-full max-w-lg flex-col items-center gap-4 rounded-[2rem] bg-white p-6 text-center text-[#10201f] shadow-2xl sm:p-9">
            <span className="flex size-16 items-center justify-center rounded-full bg-gradient-to-br from-[#17a39b] to-[#075450] text-white"><Sparkles className="size-7" aria-hidden="true" /></span>
            <h3 className="text-3xl font-semibold tracking-tight text-balance">{demo.finale.title}</h3>
            <p className="leading-relaxed text-[#4a5a59]">{demo.finale.text}</p>
            <div className="mt-1 grid w-full gap-2 sm:grid-cols-2">
              <a href={earlyAccessUrl} target="_blank" rel="noopener" className="flex items-center justify-center h-12 rounded-full bg-primary font-semibold text-white sm:col-span-2">Join early access, it’s free<span className="sr-only"> (opens in a new tab)</span></a>
              <Link href={next.href} className="flex min-h-12 items-center justify-center gap-1.5 rounded-full bg-[#fdeccf] px-4 py-2 text-sm font-semibold text-[#5f3602] sm:col-span-2">
                Next workflow: {next.name}
                <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
              </Link>
              <button type="button" onClick={() => restart('all')} className="h-12 rounded-full bg-[#eef4f4] text-sm font-semibold">Run again</button>
              <button type="button" onClick={() => setEnded(true)} className="h-12 rounded-full bg-[#eef4f4] text-sm font-semibold">Explore the screens</button>
            </div>
          </div>
        </div>
      )}
    </Shell>
  )
}

function Shell({ box, label, onClose, children }: { box: RefObject<HTMLDialogElement | null>; label: string; onClose: () => void; children: ReactNode }) {
  return (
    <dialog
      ref={box}
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      className={`${css.stage} fixed inset-0 m-0 size-full max-h-none max-w-none overflow-hidden text-white`}
      data-workflow-stage=""
    >
      {children}
    </dialog>
  )
}

function Tool({ label, onClick, icon: Icon }: { label: string; onClick: () => void; icon: typeof X }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} className="flex size-11 items-center justify-center rounded-full text-white/90 transition hover:bg-white/15">
      <Icon className="size-5" aria-hidden="true" />
    </button>
  )
}

type FrameProps = { role: RoleDef<unknown>; api: Api<unknown>; app: { key: string; n: number }; pick: (app: string) => void; service: string }

function Phone({ role, api, app, pick, bare }: FrameProps & { bare?: boolean }) {
  const current = role.apps.find((a) => a.key === app.key) ?? role.apps[0]
  return (
    <div className={`${css.device} ${bare ? 'min-h-0 flex-1' : 'h-full max-h-[780px] min-h-0 w-[350px] max-w-full rounded-[3rem] bg-gradient-to-br from-[#4b5856] via-[#131b1a] to-[#2c3735] p-[9px] shadow-[0_50px_90px_-30px_rgb(0_0_0/.8),inset_0_0_0_1px_rgb(255_255_255/.25)]'}`}>
      <div className={`flex h-full flex-col overflow-hidden bg-[#f3f7f7] text-[#10201f] ${bare ? 'rounded-t-3xl' : 'rounded-[2.45rem]'}`}>
        {!bare && (
          <div className="relative flex h-10 shrink-0 items-center justify-between px-6 text-xs font-semibold" aria-hidden="true">
            <span>9:41</span>
            <span className="absolute top-2 left-1/2 h-6 w-24 -translate-x-1/2 rounded-full bg-black" />
            <span className="flex gap-1"><Signal className="size-3.5" /><Wifi className="size-3.5" /><BatteryFull className="size-4" /></span>
          </div>
        )}
        <div className={`flex shrink-0 items-center gap-2.5 px-4 pt-2 pb-3 ${bare ? 'short:hidden' : ''}`}>
          <Face name={role.who} size={36} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] leading-tight font-semibold">{current.name}</p>
            <p className="truncate text-xs text-[#5d6b6a]">{role.who}, {role.name.toLowerCase()}</p>
          </div>
        </div>
        <div data-scroll="" className="@container min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pt-1.5 pb-5 [scrollbar-width:thin] short:pt-3">
          <div key={current.key} className={css.body}><current.Body {...api} /></div>
        </div>
        <nav aria-label={`${role.name} app`} className="flex shrink-0 border-t border-black/8 bg-white px-1 pt-1 pb-1.5 short:py-0">
          {role.apps.map((a) => {
            const Icon = a.icon
            const waiting = a.badge?.(api.s) ?? 0
            const on = a === current
            return (
              <button key={a.key} type="button" aria-current={on ? 'page' : undefined} onClick={() => pick(a.key)} className={`relative flex h-13 min-w-0 flex-1 flex-col short:h-11 items-center justify-center gap-0.5 rounded-xl text-[11px] font-medium ${on ? 'text-[#0b6560]' : 'text-[#5d6b6a]'}`}>
                <Icon className="size-5" aria-hidden="true" />
                <span className="max-w-full truncate px-0.5 short:leading-none">{a.name}</span>
                {waiting > 0 && <Badge n={waiting} />}
              </button>
            )
          })}
        </nav>
      </div>
    </div>
  )
}

const Badge = ({ n }: { n: number }) => <span className="absolute top-0.5 left-1/2 ml-1.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#c9402e] px-1 text-[11px] font-semibold text-white">{n}</span>

type Win = { key: string; x: number; y: number; z: number; max: boolean }

/** A browser window or a desktop app. Care providers get a workspace with windows, a dock and a command bar. */
function Computer({ role, api, app, pick, mode, plain, commands, say }: FrameProps & { mode: Mode; plain: boolean; commands: Demo<unknown>['commands']; say: (text: string) => void }) {
  const [wins, setWins] = useState<Win[]>([{ key: app.key, x: 0, y: 0, z: 1, max: false }])
  const [asking, setAsking] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const top = Math.max(0, ...wins.map((w) => w.z))

  const [seen, setSeen] = useState(app)
  if (seen !== app) {
    // Bring the asked window to the front, or open it.
    setSeen(app)
    const rest = wins.filter((w) => w.key !== app.key).slice(-3)
    const old = wins.find((w) => w.key === app.key)
    const n = rest.length
    setWins([...rest, { ...(old ?? { key: app.key, x: n * 18, y: n * 16, max: false }), z: top + 1 }])
  }

  function ask(text: string) {
    const command = commands.find((c) => c.match.test(text))
    say(command ? command.run(api) : `Available commands: ${commands.map((c) => c.say).join(' · ')}`)
    setAsking(false)
    if (input.current) input.current.value = ''
    input.current?.blur()
  }

  const current = role.apps.find((a) => a.key === app.key) ?? role.apps[0]
  const address = `${role.name.toLowerCase().replace(/\W+/g, '-')}.carezens.example`

  return (
    <div className={`${css.device} flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl bg-[#e8efee] text-[#10201f] shadow-[0_50px_90px_-30px_rgb(0_0_0/.8)] ring-1 ring-white/25`}>
      <div className="flex h-10 shrink-0 items-center gap-2 border-b border-black/8 px-3.5" aria-hidden="true">
        <span className="flex gap-1.5">{['#ee6a5f', '#f5bd4f', '#61c454'].map((c) => <i key={c} className="size-3 rounded-full" style={{ background: c }} />)}</span>
        {mode === 'web' ? (
          <span className="mx-auto flex h-6.5 w-3/5 max-w-sm items-center justify-center gap-1.5 truncate rounded-lg bg-white text-xs text-[#4a5a59]"><Lock className="size-3" />{address}</span>
        ) : (
          <span className="mx-auto text-xs font-semibold">Carezens OS · {role.name}</span>
        )}
      </div>

      {plain ? (
        <div className="flex min-h-0 flex-1 bg-[#f3f7f7]">
          <nav aria-label={`${role.name} website`} className="flex w-16 shrink-0 flex-col gap-1 border-r border-black/8 bg-white p-2 xl:w-44">
            {role.apps.map((a) => {
              const Icon = a.icon
              const waiting = a.badge?.(api.s) ?? 0
              return (
                <button key={a.key} type="button" aria-label={a.name} aria-current={a === current ? 'page' : undefined} onClick={() => pick(a.key)} className={`relative flex h-11 items-center gap-2.5 rounded-xl px-3.5 text-sm font-medium ${a === current ? 'bg-[#e0f1ef] text-[#07605b]' : 'text-[#4a5a59] hover:bg-black/4'}`}>
                  <Icon className="size-5 shrink-0" aria-hidden="true" />
                  <span className="hidden truncate xl:inline">{a.name}</span>
                  {waiting > 0 && <Badge n={waiting} />}
                </button>
              )
            })}
          </nav>
          <div data-scroll="" className="@container min-h-0 flex-1 overflow-y-auto p-4 xl:p-5">
            <h3 className="mb-3 text-xl font-semibold tracking-tight">{current.name}</h3>
            <div key={current.key} className={css.body}><current.Body {...api} /></div>
          </div>
        </div>
      ) : (
        <div className={`${css.wallpaper} relative flex min-h-0 flex-1 flex-col`}>
          <form
            className="relative z-40 flex shrink-0 justify-center px-3 pt-2.5"
            onSubmit={(event: FormEvent) => {
              event.preventDefault()
              if (input.current?.value.trim()) ask(input.current.value)
            }}
          >
            <label className="flex h-10 w-full max-w-md items-center gap-2 rounded-xl bg-white/92 px-3 text-sm shadow-lg">
              <Command className="size-4 shrink-0 text-[#0b6560]" aria-hidden="true" />
              <span className="sr-only">Tell the workspace what to do</span>
              <input ref={input} onFocus={() => setAsking(true)} onBlur={() => setTimeout(() => setAsking(false), 180)} placeholder={`${commands[0].say}`} maxLength={80} autoComplete="off" className="h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-[#5d6b6a]" />
            </label>
            {asking && (
              <ul className="absolute top-14 w-[calc(100%-1.5rem)] max-w-md rounded-2xl bg-white p-1.5 shadow-2xl">
                {commands.map((c) => (
                  <li key={c.say}>
                    <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => ask(c.say)} className="flex min-h-10 w-full items-center gap-2 rounded-xl px-3 text-left text-sm font-medium hover:bg-[#e8f4f3]">
                      <Sparkles className="size-4 shrink-0 text-[#c77a12]" aria-hidden="true" />
                      {c.say}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </form>
          <div className="relative min-h-0 flex-1">
            {wins.map((win) => {
              const def = role.apps.find((a) => a.key === win.key)
              if (!def) return null
              const change = (part: Partial<Win>) => setWins((old) => old.map((w) => (w.key === win.key ? { ...w, ...part } : w)))
              return (
                <Window
                  key={win.key}
                  win={win}
                  title={def.name}
                  icon={def.icon}
                  front={win.z === top}
                  onFront={() => win.z !== top && change({ z: top + 1 })}
                  onMove={(x, y) => change({ x, y })}
                  onMax={() => change({ max: !win.max })}
                  onClose={() => setWins((old) => old.filter((w) => w.key !== win.key))}
                >
                  <def.Body {...api} />
                </Window>
              )
            })}
            {wins.length === 0 && <p className="flex h-full items-center justify-center text-lg font-medium text-white/85">Open an app from the dock.</p>}
          </div>
          <nav aria-label={`${role.name} apps`} className="z-30 mx-auto mb-2.5 flex max-w-[calc(100%-1rem)] shrink-0 gap-1 rounded-2xl bg-white/85 p-1.5 shadow-xl">
            {role.apps.map((a) => {
              const Icon = a.icon
              const waiting = a.badge?.(api.s) ?? 0
              return (
                <button key={a.key} type="button" onClick={() => pick(a.key)} className="relative flex h-14 min-w-18 flex-col items-center justify-center gap-1 rounded-xl px-2 text-[11px] font-medium text-[#1f3130] transition hover:-translate-y-1 hover:bg-white">
                  <Icon className="size-5.5 text-[#0b6560]" aria-hidden="true" />
                  {a.name}
                  {waiting > 0 && <Badge n={waiting} />}
                  {wins.some((w) => w.key === a.key) && <span className="absolute bottom-0.5 size-1 rounded-full bg-[#0b7a75]" />}
                </button>
              )
            })}
          </nav>
        </div>
      )}
    </div>
  )
}

type WindowProps = { win: Win; title: string; icon: typeof X; front: boolean; onFront: () => void; onMove: (x: number, y: number) => void; onMax: () => void; onClose: () => void; children: React.ReactNode }
function Window({ win, title, icon: Icon, front, onFront, onMove, onMax, onClose, children }: WindowProps) {
  const grip = useRef<{ x: number; y: number } | null>(null)
  function move(event: PointerEvent<HTMLElement>) {
    if (!grip.current) return
    const area = event.currentTarget.parentElement!.parentElement!
    onMove(Math.max(-area.clientWidth * 0.6, Math.min(event.clientX - grip.current.x, area.clientWidth * 0.8)), Math.max(-8, Math.min(event.clientY - grip.current.y, area.clientHeight * 0.8)))
  }
  return (
    <section
      aria-label={title}
      onPointerDown={onFront}
      style={{ zIndex: win.z, ...(win.max ? {} : { transform: `translate(${win.x}px, ${win.y}px)` }) }}
      className={`absolute flex flex-col overflow-hidden bg-[#f3f7f7] shadow-[0_30px_60px_-20px_rgb(0_0_0/.65)] ring-1 ring-black/15 ${win.max ? 'inset-1 rounded-xl' : 'inset-x-3 top-2.5 bottom-3 rounded-2xl xl:right-14 xl:left-6'}`}
    >
      <header
        onPointerDown={(event) => {
          if (win.max || (event.target as Element).closest('button')) return
          grip.current = { x: event.clientX - win.x, y: event.clientY - win.y }
          event.currentTarget.setPointerCapture(event.pointerId)
        }}
        onPointerMove={move}
        onPointerUp={() => { grip.current = null }}
        onDoubleClick={onMax}
        className={`flex h-10 shrink-0 touch-none items-center gap-2 border-b border-black/8 pl-3.5 select-none ${front ? 'bg-white' : 'bg-[#e6eded]'} ${win.max ? '' : 'cursor-grab active:cursor-grabbing'}`}
      >
        <Icon className="size-4 text-[#0b6560]" aria-hidden="true" />
        <h3 className="flex-1 text-sm font-semibold">{title}</h3>
        <button type="button" aria-label={win.max ? `Make ${title} smaller` : `Make ${title} larger`} onClick={onMax} className="flex size-10 items-center justify-center hover:bg-black/6">{win.max ? <Minus className="size-4" /> : <Square className="size-3.5" />}</button>
        <button type="button" aria-label={`Close ${title}`} onClick={onClose} className="flex size-10 items-center justify-center hover:bg-[#c9402e] hover:text-white"><X className="size-4" /></button>
      </header>
      <div data-scroll="" className="@container min-h-0 flex-1 overflow-y-auto p-4"><div className={css.body}>{children}</div></div>
    </section>
  )
}
