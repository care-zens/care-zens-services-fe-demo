'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { Check, Pause, Play } from 'lucide-react'
import type { WorkflowPage } from './page'
import type { PlaceScene } from './place-scene'

/** A walk through the real places of a service, in 3D. The steps work without 3D too. */
export function Place({ slug, rooms, label }: { slug: string; rooms: WorkflowPage['place']; label: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const scene = useRef<PlaceScene | null>(null)
  const [step, setStep] = useState(0)
  // The picture of the whole place comes first. The camera goes in when the walk starts.
  const [walking, setWalking] = useState(false)
  const [started, setStarted] = useState(false)
  const [ready, setReady] = useState(false)
  const view = started ? step : -1
  const now = useRef(view)

  useEffect(() => {
    now.current = view
    scene.current?.go(view)
  }, [view])

  useEffect(() => {
    if (!walking) return
    const timer = setTimeout(() => {
      if (step < rooms.length - 1) setStep(step + 1)
      else setWalking(false)
    }, 6500)
    return () => clearTimeout(timer)
  }, [walking, step, rooms.length])

  useEffect(() => {
    const el = canvas.current
    if (!el) return
    const force = new URLSearchParams(window.location.search).has('scene')
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let gone = false
    let asked = false
    let seen = false
    const follow = () => scene.current?.play(seen && !document.hidden)
    const start = async () => {
      const { startPlace } = await import('./place-scene')
      if (gone) return
      scene.current = startPlace(el, rooms, { still, force })
      if (!scene.current) return
      if (force) Object.assign(window, { placeScene: scene.current })
      scene.current.go(now.current)
      setReady(true)
      follow()
    }
    const watcher = new IntersectionObserver(
      ([entry]) => {
        seen = entry.isIntersecting
        if (seen && !asked) {
          asked = true
          void start()
        }
        follow()
      },
      { rootMargin: '30% 0px' },
    )
    watcher.observe(el)
    document.addEventListener('visibilitychange', follow)
    return () => {
      gone = true
      watcher.disconnect()
      document.removeEventListener('visibilitychange', follow)
      scene.current?.stop()
      scene.current = null
    }
  }, [rooms])

  const room = rooms[step]
  function go(n: number) {
    setWalking(false)
    setStarted(true)
    setStep(n)
  }
  function toggle() {
    if (walking) return setWalking(false)
    if (!started || step === rooms.length - 1) setStep(0)
    setStarted(true)
    setWalking(true)
  }

  return (
    <div data-walk="place" className="relative overflow-hidden rounded-3xl bg-[#e3e9e6] shadow-[0_50px_110px_rgb(2_18_17/.28)] md:rounded-[2rem]">
      <div role="img" aria-label={label} className="relative h-90 sm:h-[min(74vh,41rem)]">
        <Image src={`/workflows/${slug}/place.webp`} alt="" fill sizes="(min-width: 1400px) 1320px, 100vw" className={`object-cover transition-opacity duration-500 ${ready ? 'opacity-0' : ''}`} />
        <canvas ref={canvas} className={`absolute inset-0 size-full transition-opacity duration-700 ${ready ? '' : 'opacity-0'}`} />
      </div>
      <div className={`bg-[#082523] p-5 text-white transition-opacity duration-500 ${started ? '' : 'sm:invisible sm:opacity-0'} sm:absolute sm:top-6 sm:left-6 sm:w-80 sm:rounded-3xl sm:bg-[#082523]/92 sm:p-6`} aria-live="polite">
        <p className="text-sm font-semibold text-[#ffc678]">Stop {step + 1} of {rooms.length}</p>
        <h3 className="mt-1 text-2xl font-semibold tracking-tight">{room.title}</h3>
        <p className="mt-2 min-h-18 leading-relaxed text-[#cfe3e0]">{room.text}</p>
        <ul key={step} className="mt-3 flex flex-col gap-2">
          {room.events.map((event, i) => (
            <li key={event} style={{ animationDelay: `${300 + i * 350}ms` }} className="animate-rise flex items-center gap-2 rounded-xl bg-white/8 px-3 py-2 text-[15px] font-medium ring-1 ring-[#7fe8dc]/30"><Check className="size-4 text-[#7fe8dc]" strokeWidth={3} aria-hidden="true" />{event}</li>
          ))}
        </ul>
      </div>
      <div className="flex flex-wrap items-center gap-3 bg-[#082523] px-5 pb-5 sm:absolute sm:inset-x-6 sm:bottom-6 sm:bg-transparent sm:p-0">
        <button type="button" onClick={toggle} className="flex h-12 shrink-0 items-center gap-2 rounded-full bg-[#f2a541] px-5 whitespace-nowrap font-semibold text-[#241503] shadow-lg transition hover:-translate-y-0.5">
          {walking ? <Pause className="size-4 fill-current" aria-hidden="true" /> : <Play className="size-4 fill-current" aria-hidden="true" />}
          {walking ? 'Pause' : 'Start the tour'}
        </button>
        <div className="ml-auto flex gap-0.5 rounded-full sm:gap-1.5 bg-[#082523] p-1.5" role="group" aria-label="Stops">
          {rooms.map((r, i) => (
            <button key={r.title} type="button" aria-label={`Stop ${i + 1}: ${r.title}`} aria-pressed={started && i === step} onClick={() => go(i)} className="flex h-9 min-w-9 items-center justify-center rounded-full text-sm font-semibold text-white/80 sm:px-3 transition hover:bg-white/12 aria-pressed:bg-[#7fe8dc] aria-pressed:text-[#062b28]">
              <span className="lg:hidden">{i + 1}</span>
              <span className="max-lg:hidden">{r.title}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
