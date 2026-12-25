'use client'

import { useCallback, useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import Image from 'next/image'
import Link from 'next/link'
import { Check, Compass, Menu, Power, TriangleAlert, X } from 'lucide-react'
import { EarlyAccessLink } from '@/components/early-access'
import { www } from '@/lib/site'
import { LaunchLink } from '@/services/launch-link'
import { launchPath } from '@/services/paths'
import { calcs } from './calc'
import css from './os.module.css'

/* ---------- The bar at the top ---------- */
export function Bar({ badge, links, inside, launch }: { badge: string; links: [id: string, label: string][]; inside?: boolean; launch?: string }) {
  const [open, setOpen] = useState(false)
  const meter = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const measure = () => {
      const all = document.documentElement.scrollHeight - window.innerHeight
      if (meter.current) meter.current.style.transform = `scaleX(${all > 0 ? Math.min(1, window.scrollY / all) : 0})`
    }
    measure()
    window.addEventListener('scroll', measure, { passive: true })
    return () => window.removeEventListener('scroll', measure)
  }, [])
  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <>
      <span ref={meter} aria-hidden="true" className="fixed inset-x-0 top-0 z-[52] h-0.75 origin-left scale-x-0 bg-[#f2a541]" />
      <div className="fixed inset-x-2.5 top-2.5 z-50 rounded-[2rem] border border-white/16 bg-[#06201e]/95 text-white shadow-[0_14px_40px_rgb(3_20_19/.28)] sm:inset-x-3.5 sm:top-3.5">
        <nav aria-label="Main" className="flex h-15 items-center gap-1 pr-2 pl-4 sm:pl-5">
          <Link href="/" className={`mr-auto flex min-h-11 items-center gap-1.5 text-lg font-bold tracking-tight ${inside ? 'xl:mr-4' : 'lg:mr-4'}`}>
            <Image src="/icon.svg" alt="" width={26} height={26} aria-hidden="true" />
            <span>Care<span className="text-[#7fe8dc]">zens</span></span>
            <span className={`ml-1 rounded-full bg-[#f2a541]/20 px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-[#ffcd8a] ${inside ? 'max-sm:hidden xl:max-[1400px]:hidden' : 'max-[420px]:hidden'}`}>{badge}</span>
          </Link>
          <ul className={`mr-auto hidden items-center ${inside ? 'xl:flex' : 'lg:flex'}`}>
            {links.map(([id, label]) => <li key={id}><a href={`#${id}`} className="flex h-11 items-center rounded-full px-3 text-[15px] text-[#c3dad7] transition hover:bg-white/8 hover:text-white">{label}</a></li>)}
            {inside && <li><Link href="/" className="flex h-11 items-center rounded-full px-3 text-[15px] text-[#c3dad7] transition hover:bg-white/8 hover:text-white">All workflows</Link></li>}
          </ul>
          {launch && <LaunchLink slug={launch} className="hidden h-11 items-center gap-2 rounded-full px-4.5 text-[15px] font-semibold ring-1 ring-white/28 transition hover:bg-white/10 md:flex"><Power className="size-4" aria-hidden="true" />Launch</LaunchLink>}
          <EarlyAccessLink className="ml-1.5 h-11 rounded-full bg-[#f2a541] px-4.5 text-[15px] font-semibold whitespace-nowrap text-[#241503] max-[340px]:px-3 max-[340px]:text-sm max-[300px]:hidden transition hover:brightness-105">Early access</EarlyAccessLink>
          <button type="button" aria-expanded={open} aria-controls="bar-menu" aria-label={open ? 'Close the menu' : 'Open the menu'} onClick={() => setOpen(!open)} className={`flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-white/10 ${inside ? 'xl:hidden' : 'lg:hidden'}`}>{open ? <X className="size-5.5" aria-hidden="true" /> : <Menu className="size-5.5" aria-hidden="true" />}</button>
        </nav>
        {open && (
          <ul id="bar-menu" className={`border-t border-white/12 p-2 ${inside ? 'xl:hidden' : 'lg:hidden'}`} onClick={(e) => (e.target as HTMLElement).closest('a') && setOpen(false)}>
            {links.map(([id, label]) => <li key={id}><a href={`#${id}`} className="flex min-h-12 items-center rounded-2xl px-4 text-[17px] hover:bg-white/8">{label}</a></li>)}
            {launch && <li><LaunchLink slug={launch} className="flex min-h-12 items-center rounded-2xl px-4 text-[17px] font-semibold text-[#ffcd8a] hover:bg-white/8">Launch the workflow</LaunchLink></li>}
            <li><Link href="/" className="flex min-h-12 items-center rounded-2xl px-4 text-[17px] hover:bg-white/8">All workflows</Link></li>
            <li><a href={www('/services')} className="flex min-h-12 items-center rounded-2xl px-4 text-[17px] hover:bg-white/8">Our services</a></li>
            <li><a href={www('/contact')} className="flex min-h-12 items-center rounded-2xl px-4 text-[17px] hover:bg-white/8">Contact</a></li>
          </ul>
        )}
      </div>
    </>
  )
}

/* ---------- Flowing silk behind the first and the last section ---------- */
const silk = `precision highp float;uniform vec2 r;uniform float t;uniform vec2 m;
void main(){vec2 p=(gl_FragCoord.xy*2.-r)/min(r.x,r.y);p+=m*.12;vec2 q=p*.62;
for(int i=1;i<5;i++){float f=float(i);q.x+=.55/f*sin(f*1.7*q.y+t*.21+f*1.3);q.y+=.42/f*cos(f*1.5*q.x+t*.17+f*.7);}
float fold=sin(q.x*2.1+q.y*1.3);float sheen=pow(1.-abs(fold),5.);float body=.5+.5*sin(q.x*1.6-q.y*2.2+t*.1);
vec3 c=mix(vec3(.012,.075,.071),vec3(.028,.30,.285),body*.85);
c+=vec3(.10,.62,.57)*sheen*.42;float warm=smoothstep(.45,1.,sin(q.y*1.7-q.x*.8+1.2+t*.08));c+=vec3(.95,.52,.16)*warm*sheen*.55;
c*=1.-.34*smoothstep(.5,2.3,length(p));float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
gl_FragColor=vec4(c+(g-.5)*.018,1.);}`

export function Silk() {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = canvas.current
    // Phones keep the still background, which saves their battery.
    if (!el || !window.matchMedia('(min-width: 768px) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return
    let gl: WebGLRenderingContext | null = null
    let frame = 0
    let seen = false
    let clean = () => {}
    const begin = () => {
      // Computers without a graphics card keep the still background.
      gl = el.getContext('webgl', { antialias: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true })
      if (!gl) return
      const g = gl
      const program = g.createProgram()
      const add = (type: number, source: string) => {
        const shader = g.createShader(type)!
        g.shaderSource(shader, source)
        g.compileShader(shader)
        g.attachShader(program, shader)
      }
      add(g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')
      add(g.FRAGMENT_SHADER, silk)
      g.linkProgram(program)
      if (!g.getProgramParameter(program, g.LINK_STATUS)) return
      g.useProgram(program)
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer())
      g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW)
      const a = g.getAttribLocation(program, 'a')
      g.enableVertexAttribArray(a)
      g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0)
      const [size, time, mouse] = ['r', 't', 'm'].map((name) => g.getUniformLocation(program, name))
      let [mx, my, x, y] = [0, 0, 0, 0]
      const resize = () => {
        el.width = Math.max(1, el.clientWidth * 0.55)
        el.height = Math.max(1, el.clientHeight * 0.55)
        g.viewport(0, 0, el.width, el.height)
        g.uniform2f(size, el.width, el.height)
      }
      const draw = (now: number) => {
        x += (mx - x) * 0.04
        y += (my - y) * 0.04
        g.uniform2f(mouse, x, y)
        g.uniform1f(time, now / 1000 + 20)
        g.drawArrays(g.TRIANGLES, 0, 3)
        frame = seen && !document.hidden ? requestAnimationFrame(draw) : 0
      }
      const wake = () => {
        if (!frame && seen && !document.hidden) frame = requestAnimationFrame(draw)
      }
      const point = (e: PointerEvent) => {
        mx = (e.clientX / window.innerWidth) * 2 - 1
        my = 1 - (e.clientY / window.innerHeight) * 2
      }
      const sizes = new ResizeObserver(resize)
      sizes.observe(el)
      const watcher = new IntersectionObserver(([entry]) => {
        seen = entry.isIntersecting
        wake()
      })
      watcher.observe(el)
      window.addEventListener('pointermove', point, { passive: true })
      document.addEventListener('visibilitychange', wake)
      el.style.opacity = '1'
      clean = () => {
        sizes.disconnect()
        watcher.disconnect()
        window.removeEventListener('pointermove', point)
        document.removeEventListener('visibilitychange', wake)
      }
    }
    // The words of the page come first. The movement starts with the visitor's own first movement.
    const first = new AbortController()
    const start = () => {
      first.abort()
      begin()
    }
    for (const type of ['pointermove', 'scroll', 'keydown']) window.addEventListener(type, start, { passive: true, signal: first.signal })
    return () => {
      first.abort()
      cancelAnimationFrame(frame)
      clean()
    }
  }, [])
  return <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 -z-10 size-full opacity-0 transition-opacity duration-1000" />
}

/* ---------- One sentence that gets something done ---------- */
export type Sentence = { text: string; done: string; note: string; as: string; slug: string }
const urgent = /emergenc|urgent|accident|heart|stroke|bleed|unconscious|breath|collaps|dying|poison|suicid|help me|right now|chest pain/i
const plain = (text: string): string[] => text.toLowerCase().match(/[a-z+0-9]{2,}/g) ?? []

export function Say({ sentences, label, children }: { sentences: Sentence[]; label: string; children: ReactNode }) {
  const [typed, setTyped] = useState(sentences[0].text)
  const [now, setNow] = useState(0)
  const [shown, setShown] = useState(true)
  const [answer, setAnswer] = useState<'none' | 'urgent'>('none')
  const input = useRef<HTMLInputElement>(null)
  const id = useId()

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let alive = true
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
    void (async () => {
      await wait(4200)
      for (let i = 1; alive; i = (i + 1) % sentences.length) {
        while (alive && (document.hidden || window.scrollY > window.innerHeight || document.activeElement === input.current)) await wait(600)
        if (!alive) return
        setShown(false)
        await wait(350)
        for (let n = 1; alive && n <= sentences[i].text.length; n++) {
          setTyped(sentences[i].text.slice(0, n))
          await wait(34)
        }
        await wait(450)
        if (!alive) return
        setNow(i)
        setShown(true)
        await wait(3800)
      }
    })()
    return () => {
      alive = false
    }
  }, [sentences])

  function submit(event: FormEvent) {
    event.preventDefault()
    const text = input.current?.value.trim() ?? ''
    if (urgent.test(text)) return setAnswer('urgent')
    setAnswer('none')
    const asked = plain(text)
    const score = (s: Sentence) => plain(s.text).filter((w) => w.length > 2 && asked.includes(w)).length
    const best = text ? [...sentences].sort((a, b) => score(b) - score(a))[0] : sentences[now]
    window.open(launchPath(best.slug, text && !score(best) ? 'watch' : best.as), '_blank', 'noopener')
  }
  const { done, note } = sentences[now]

  return (
    <>
      <form onSubmit={submit} data-walk="say" className="flex w-full max-w-xl items-center gap-1 rounded-3xl bg-white/96 p-2 shadow-[0_30px_80px_rgb(0_0_0/.35),0_0_0_6px_rgb(127_232_220/.16)]">
        <label htmlFor={id} className="sr-only">{label}</label>
        <input ref={input} id={id} type="text" autoComplete="off" maxLength={90} placeholder={typed} onChange={() => setAnswer('none')} className="h-13 min-w-0 flex-1 rounded-2xl bg-transparent px-3 text-base text-ellipsis text-[#0b2b28] outline-none placeholder:text-[#3d5a57] placeholder:opacity-100 sm:text-[17px]" />
        <button type="submit" className="h-13 shrink-0 rounded-[1.05rem] bg-[#0b7a75] px-5 font-bold text-white transition hover:bg-[#075e5a] sm:px-6">Run</button>
      </form>
      {answer === 'urgent' && (
        <p role="alert" className="flex max-w-xl gap-3 rounded-2xl bg-[#fdeccf] p-4 leading-relaxed font-medium text-[#5f3602]"><TriangleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />This is only a sample workflow and cannot send help. Call your local emergency number or go to the nearest hospital now.</p>
      )}
      {children}
      <div className={`${css.done} ${shown ? css.on : ''}`} aria-hidden="true">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#0b7a75] text-white"><Check className="size-5" strokeWidth={3} /></span>
        <span><b className="block text-[15px] leading-tight">{done}</b><span className="text-[13px] text-[#58716e]">{note}</span></span>
      </div>
    </>
  )
}

/* ---------- Sliders ---------- */
export function Calculator({ slug }: { slug: string }) {
  const { fields, result } = calcs[slug]
  const [values, setValues] = useState(() => Object.fromEntries(fields.map((f) => [f.key, f.value])))
  const { label, value, level, tip } = result(values)
  return (
    <div data-walk="calc" className="grid gap-8 rounded-3xl bg-white p-5 text-[#1d1d1f] shadow-[0_40px_90px_rgb(3_45_42/.35)] sm:p-8 md:rounded-[2rem] lg:grid-cols-[1.1fr_1fr] lg:gap-12 lg:p-10">
      <div className="flex flex-col justify-center gap-7">
        {fields.map((f) => (
          <label key={f.key} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-lg">
            {f.label}
            <b className={`${css.display} text-xl text-[#0b6560] tabular-nums`}>{values[f.key]}{f.unit && ` ${f.unit}`}</b>
            <input type="range" min={f.min} max={f.max} step={f.max > 80 ? 5 : 1} value={values[f.key]} onChange={(e) => setValues({ ...values, [f.key]: Number(e.target.value) })} className="col-span-2 h-8 w-full cursor-pointer accent-[#0b7a75]" />
          </label>
        ))}
      </div>
      <div className="flex min-h-72 flex-col justify-center rounded-3xl bg-[#edf6f3] p-6 sm:p-8" aria-live="polite">
        <p className="font-semibold text-[#46615d]">{label}</p>
        <p className={`${css.display} mt-1 text-5xl font-semibold tracking-tight sm:text-6xl`}>{value}</p>
        <span className="mt-5 block h-2 overflow-hidden rounded-full bg-black/8" aria-hidden="true"><span className="block h-full origin-left rounded-full bg-gradient-to-r from-[#0b7a75] to-[#f2a541] transition-transform duration-500" style={{ transform: `scaleX(${level})` }} /></span>
        <p className="mt-5 text-lg leading-relaxed text-[#3a4a49]">{tip}</p>
      </div>
    </div>
  )
}

/* ---------- Guided walkthrough ---------- */
type Stop = { at: string; title: string; text: string }
export function Walk({ stops, className }: { stops: Stop[]; className?: string }) {
  const [n, setN] = useState(-1)
  const [spot, setSpot] = useState<{ top: number; left: number; width: number; height: number } | null>(null)
  const opener = useRef<HTMLButtonElement>(null)
  const next = useRef<HTMLButtonElement>(null)
  const on = n >= 0
  const end = useCallback(() => {
    setN(-1)
    opener.current?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    if (!on) return
    const target = document.querySelector(`[data-walk="${stops[n].at}"]`)
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    target?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' })
    next.current?.focus({ preventScroll: true })
    const place = () => {
      const r = target?.getBoundingClientRect()
      if (!r) return
      const top = Math.max(r.top - 8, 6)
      const left = Math.max(r.left - 8, 6)
      setSpot({ top, left, width: Math.min(r.width + 16, window.innerWidth - left - 6), height: Math.max(0, Math.min(r.bottom + 8, window.innerHeight - 6) - top) })
    }
    place()
    const timer = setInterval(place, 100)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && end()
    window.addEventListener('keydown', onKey)
    return () => {
      clearInterval(timer)
      window.removeEventListener('keydown', onKey)
    }
  }, [on, n, stops, end])

  return (
    <>
      <button ref={opener} type="button" onClick={() => setN(0)} className={className}><Compass className="size-4" aria-hidden="true" />Guided tour</button>
      {on && createPortal(
        <>
          {spot && <span aria-hidden="true" className="pointer-events-none fixed z-[60] rounded-3xl shadow-[0_0_0_9999px_rgb(8_37_35/.6),0_0_26px_#f2a541] ring-2 ring-[#f2a541] transition-all duration-300 motion-reduce:transition-none" style={spot} />}
          <div role="dialog" aria-label="Guided walkthrough" className="fixed inset-x-3 bottom-3 z-[61] mx-auto max-w-md rounded-3xl bg-white p-5 text-left text-[#1d1d1f] shadow-2xl sm:bottom-5">
            <p className="text-sm font-semibold text-[#8a4c00]">Stop {n + 1} of {stops.length}</p>
            <p className={`${css.display} mt-0.5 text-xl font-semibold`}>{stops[n].title}</p>
            <p className="mt-1 leading-relaxed text-[#56605f]">{stops[n].text}</p>
            <div className="mt-4 flex gap-2">
              {n > 0 && <button type="button" onClick={() => setN(n - 1)} className="h-11 rounded-full px-4 font-semibold ring-1 ring-black/14">Back</button>}
              <button ref={next} type="button" onClick={() => (n < stops.length - 1 ? setN(n + 1) : end())} className="h-11 rounded-full bg-[#0b7a75] px-5 font-semibold text-white">{n < stops.length - 1 ? 'Next' : 'Finish'}</button>
              <button type="button" onClick={end} className="ml-auto h-11 rounded-full px-4 font-semibold text-[#46615d] hover:bg-black/5">Close</button>
            </div>
          </div>
        </>,
        document.body,
      )}
    </>
  )
}
