'use client'

import { useEffect, useRef, useState } from 'react'
import { Maximize, Pause, Play, SkipBack, SkipForward } from 'lucide-react'

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`
export type FilmPart = { label: string; at: number }

/**
 * A recorded workflow with chapters. It plays by itself without sound while it is on the screen, and stops when it is not.
 * It waits for a press when someone asked for less motion or less data. Phones get a tall recording that is easy to read.
 */
export function WorkflowFilm({ slug, title, seconds, parts, className = '' }: { slug: string; title: string; seconds: number; parts: FilmPart[]; className?: string }) {
  const video = useRef<HTMLVideoElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const paused = useRef(false)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [length, setLength] = useState(seconds)
  const [tall, setTall] = useState<boolean | null>(null)

  useEffect(() => {
    const narrow = window.matchMedia('(max-width: 639px)')
    const measure = () => setTall(narrow.matches)
    measure()
    narrow.addEventListener('change', measure)
    return () => narrow.removeEventListener('change', measure)
  }, [])

  useEffect(() => {
    const el = video.current
    if (!el || tall === null) return
    const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    if (saving || window.matchMedia('(prefers-reduced-motion: reduce)').matches) paused.current = true
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) el.pause()
        else if (!paused.current) void el.play().catch(() => {})
      },
      { threshold: 0.35 },
    )
    watcher.observe(el)
    return () => {
      watcher.disconnect()
    }
  }, [tall, slug])

  function toggle() {
    const el = video.current
    if (!el) return
    paused.current = !el.paused
    if (el.paused) {
      void el.play().catch(() => {})
    } else el.pause()
  }
  // The phone recording is a little longer, so the chapters stretch with it.
  const at = parts.map((p) => (p.at / seconds) * length)
  const now = Math.max(0, at.findLastIndex((t) => time >= t - 0.05))
  function jump(n: number) {
    const el = video.current
    if (!el) return
    const to = at[(n + parts.length) % parts.length]
    paused.current = false
    const go = () => {
      el.currentTime = to
      setTime(to)
      void el.play().catch(() => {})
    }
    if (el.readyState >= 1) go()
    else {
      el.addEventListener('loadedmetadata', go, { once: true })
      el.load()
    }
  }
  const file = `/workflows/${slug}/${tall ? 'video-phone' : 'video'}`
  const round = 'flex size-11 shrink-0 items-center justify-center rounded-full bg-white/8 text-white ring-1 ring-white/18 transition hover:bg-white/16'

  return (
    <div ref={box} data-walk="film" className={`overflow-hidden rounded-3xl bg-[#04100f] text-white shadow-[0_50px_110px_rgb(2_18_17/.35)] ring-1 ring-black/10 max-sm:mx-auto max-sm:max-w-92 md:rounded-[2rem] ${className}`}>
      <div className="relative max-sm:aspect-[982/1740] sm:aspect-video">
        <video
          key={file}
          ref={video}
          className="size-full object-contain"
          src={tall === null ? undefined : `${file}.mp4`}
          poster={tall === null ? undefined : `${file}.webp`}
          aria-label={title}
          muted
          loop
          playsInline
          preload="none"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onLoadedMetadata={(e) => setLength(e.currentTarget.duration)}
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        />
        <button type="button" onClick={toggle} tabIndex={-1} aria-hidden="true" className="absolute inset-0">
          <span className={`absolute inset-0 m-auto flex size-20 items-center justify-center rounded-full bg-[#f2a541] text-[#241503] shadow-xl transition ${playing ? 'scale-75 opacity-0' : ''}`}><Play className="ml-1 size-8 fill-current" /></span>
        </button>
      </div>
      <div className="flex items-center gap-2 bg-[#031211] p-3 sm:px-4">
        <button type="button" aria-label="Chapter before" onClick={() => jump(now - 1)} className={`${round} max-sm:hidden`}><SkipBack className="size-4" aria-hidden="true" /></button>
        <button type="button" aria-label={playing ? `Pause: ${title}` : `Play: ${title}`} onClick={toggle} className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#f2a541] text-[#241503] transition hover:brightness-105">{playing ? <Pause className="size-4 fill-current" aria-hidden="true" /> : <Play className="ml-0.5 size-4 fill-current" aria-hidden="true" />}</button>
        <button type="button" aria-label="Next chapter" onClick={() => jump(now + 1)} className={`${round} max-sm:hidden`}><SkipForward className="size-4" aria-hidden="true" /></button>
        <div role="group" aria-label="Chapters" className="flex min-w-0 flex-1 gap-1 sm:mx-2 sm:gap-1.5">
          {parts.map((p, i) => {
            const end = at[i + 1] ?? length
            const done = Math.min(1, Math.max(0, (time - at[i]) / (end - at[i])))
            return (
              <button key={p.label} type="button" aria-label={`Chapter ${i + 1}: ${p.label}`} aria-current={i === now ? 'step' : undefined} onClick={() => jump(i)} style={{ flexGrow: end - at[i] }} className="group flex h-11 min-w-7 basis-0 flex-col justify-center gap-2 text-left">
                <span className="block h-1 overflow-hidden rounded-full bg-white/16"><span className="block h-full origin-left rounded-full bg-[#f2a541]" style={{ transform: `scaleX(${done})` }} /></span>
                <span className="hidden truncate text-[13px] font-medium text-[#8fb5b1] group-hover:text-white group-aria-[current=step]:text-white lg:block">{p.label}</span>
              </button>
            )
          })}
        </div>
        <span className="text-sm text-[#a9c4c1] tabular-nums max-sm:hidden">{clock(time)} / {clock(length)}</span>
        <button type="button" aria-label={`Full screen: ${title}`} onClick={() => void video.current?.requestFullscreen?.()} className={round}><Maximize className="size-4" aria-hidden="true" /></button>
      </div>
    </div>
  )
}
