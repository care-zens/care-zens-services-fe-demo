'use client'

import { useEffect, useRef, useState } from 'react'
import type { DeviceScene, Shot } from './device-scene'
import { LaptopFrame, PhoneFrame } from './frames'

type Props = {
  shots: Shot[]
  /** What the devices show, for people who cannot see them. */
  label: string
  active: number
  /** Turns the devices as the page scrolls: 0 at the start of the section, 1 at the end. */
  progress?: React.RefObject<number>
  priority?: boolean
  className?: string
}

/**
 * The phone and the second device. Pictures in plain frames are there at once, and on computers without fast graphics they stay.
 * The 3D version takes their place when it is close to the screen, and stops when it is out of view or a workflow is open.
 */
export function Devices({ shots, label, active, progress, priority, className = '' }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const scene = useRef<DeviceScene | null>(null)
  const wanted = useRef(active)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    wanted.current = active
    scene.current?.show(active)
  }, [active])

  useEffect(() => {
    const el = canvas.current
    if (!el) return
    const force = new URLSearchParams(window.location.search).has('scene')
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const area = el.closest('section')
    let gone = false
    let asked = false
    let seen = false
    let pointer = 0
    const follow = () => scene.current?.play(seen && !document.hidden)
    const start = async () => {
      const { startDevices } = await import('./device-scene')
      if (gone) return
      scene.current = startDevices(el, shots, { still, force, first: wanted.current })
      if (!scene.current) return
      if (force) Object.assign(window, { scene: scene.current })
      scene.current.show(wanted.current)
      window.setTimeout(() => !gone && setReady(true), 350)
      follow()
    }
    const watcher = new IntersectionObserver(
      ([entry]) => {
        seen = entry.isIntersecting
        if (seen && !asked) {
          asked = true
          // The words of the page come first.
          if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(() => void start(), { timeout: 2500 })
          else window.setTimeout(start, 700)
        }
        follow()
      },
      { rootMargin: '25% 0px' },
    )
    watcher.observe(el)
    const move = () => scene.current?.turn(pointer + ((progress?.current ?? 0.5) - 0.5) * 1.1, 0)
    const point = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      pointer = (event.clientX / window.innerWidth) * 1.2 - 0.6
      move()
    }
    document.addEventListener('visibilitychange', follow)
    area?.addEventListener('pointermove', point)
    if (progress) window.addEventListener('scroll', move, { passive: true })
    return () => {
      gone = true
      watcher.disconnect()
      document.removeEventListener('visibilitychange', follow)
      area?.removeEventListener('pointermove', point)
      window.removeEventListener('scroll', move)
      scene.current?.stop()
      scene.current = null
    }
  }, [shots, progress])

  const { a, b, bPhone, front } = shots[active]
  return (
    <div role="img" aria-label={label} className={`relative ${className}`}>
      <div className={`absolute inset-0 flex items-center justify-center transition-opacity duration-500 ${ready ? 'opacity-0' : ''}`} aria-hidden="true">
        <div className="relative flex h-full max-h-[34rem] w-full max-w-3xl items-center justify-center">
          <PhoneFrame src={a} priority={priority} className={`absolute left-[4%] h-[82%] max-sm:h-[88%] ${front === 'a' ? 'z-10' : 'scale-90'}`} />
          {bPhone ? <PhoneFrame src={b} className={`absolute right-[10%] h-[82%] ${front === 'b' ? 'z-10' : 'scale-90'}`} /> : <LaptopFrame src={b} className={`absolute right-0 w-[78%] ${front === 'b' ? '' : 'scale-95'}`} />}
        </div>
      </div>
      <canvas ref={canvas} className={`absolute inset-0 size-full transition-opacity duration-700 ${ready ? '' : 'opacity-0'}`} />
    </div>
  )
}
