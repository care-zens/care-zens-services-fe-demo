'use client'

import { useId, type ReactNode } from 'react'
import { Ambulance, Car, Check, House, Hospital, MapPin, type LucideIcon } from 'lucide-react'
import s from './try.module.css'

/** Building blocks shared by every demo screen. The device around them is a container, so @md: means "on a wide device". */

type BtnProps = {
  /** Name of this button for the guide. */
  g?: string
  onClick?: () => void
  children: ReactNode
  tone?: 'solid' | 'soft' | 'line' | 'amber' | 'red'
  disabled?: boolean
  className?: string
  label?: string
  /** For a button that stays chosen. */
  pressed?: boolean
}
const tones = {
  solid: 'bg-gradient-to-b from-[#0f8f89] to-[#0a6a66] text-white shadow-[inset_0_1px_0_rgb(255_255_255/.25),0_8px_18px_-10px_#0b7a75]',
  soft: 'bg-[#e4f2f1] text-[#08605c] hover:bg-[#d5ebe9]',
  line: 'bg-white text-[#1d1d1f] ring-1 ring-black/12 ring-inset hover:bg-[#f4f8f8]',
  amber: 'bg-gradient-to-b from-[#f8bb62] to-[#ee9b30] text-[#2b1a02] shadow-[inset_0_1px_0_rgb(255_255_255/.5)]',
  red: 'bg-[#fdeceb] text-[#a5281b] hover:bg-[#fbdedb]',
}
export function Btn({ g, onClick, children, tone = 'solid', disabled, className = '', label, pressed }: BtnProps) {
  return (
    <button
      type="button"
      data-g={g}
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-pressed={pressed}
      className={`flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-45 ${tones[tone]} ${className}`}
    >
      {children}
    </button>
  )
}

/** A choice in a list of choices. */
export function Chip({ g, on, onClick, children }: { g?: string; on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      data-g={g}
      aria-pressed={on}
      onClick={onClick}
      className={`flex min-h-10 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium transition active:scale-95 ${
        on ? 'bg-[#0b7a75] text-white' : 'bg-white text-[#3a3a3c] ring-1 ring-black/10 ring-inset hover:bg-[#eef6f5]'
      }`}
    >
      {children}
    </button>
  )
}

export function Card({ children, className = '', glow, why }: { children: ReactNode; className?: string; glow?: boolean; /** Number of the reason on the service page that shows a picture of this card. */ why?: number }) {
  return <div data-why={why} className={`rounded-2xl bg-white p-3.5 ring-1 ring-black/6 ${glow ? s.glow : 'shadow-[0_1px_2px_rgb(8_37_35/.05)]'} ${className}`}>{children}</div>
}

export function Title({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <div>
      <h4 className="text-[17px] leading-tight font-semibold tracking-tight text-[#10201f]">{children}</h4>
      {sub && <p className="mt-0.5 text-[13px] leading-snug text-[#5d6b6a]">{sub}</p>}
    </div>
  )
}

export const Label = ({ children }: { children: ReactNode }) => <p className="text-xs font-semibold text-[#5d6b6a]">{children}</p>

const shades = ['from-[#17a39b] to-[#075450]', 'from-[#f6b45a] to-[#b9660f]', 'from-[#5b8def] to-[#25458f]', 'from-[#e58aa0] to-[#8e2f4a]', 'from-[#8c7be0] to-[#40317f]']
export function Face({ name, size = 40, ring }: { name: string; size?: number; ring?: boolean }) {
  const words = name.replace(/^Dr\.? /, '').split(' ')
  const shade = shades[[...name].reduce((sum, c) => sum + c.charCodeAt(0), 0) % shades.length]
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: size * 0.36 }}
      className={`flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br font-semibold text-white ${shade} ${ring ? 'ring-2 ring-[#17a39b] ring-offset-2' : ''}`}
    >
      {words[0][0]}
      {words[1]?.[0]}
    </span>
  )
}

export function Tile({ icon: Icon, tone = 'teal' }: { icon: LucideIcon; tone?: 'teal' | 'amber' | 'red' | 'grey' }) {
  const look = { teal: 'bg-[#e0f1ef] text-[#0b6560]', amber: 'bg-[#fdf0db] text-[#96580a]', red: 'bg-[#fde9e7] text-[#b3301f]', grey: 'bg-[#eef1f1] text-[#4d5a59]' }[tone]
  return (
    <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${look}`}>
      <Icon className="size-5" aria-hidden="true" />
    </span>
  )
}

export function Row({ left, title, sub, right, className = '' }: { left?: ReactNode; title: ReactNode; sub?: ReactNode; right?: ReactNode; className?: string }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {left}
      <div className="min-w-0 flex-1">
        <p className="text-sm leading-snug font-semibold text-[#10201f]">{title}</p>
        {sub && <p className="text-[13px] leading-snug text-[#5d6b6a]">{sub}</p>}
      </div>
      {right}
    </div>
  )
}

export function Pill({ children, tone = 'teal' }: { children: ReactNode; tone?: 'teal' | 'amber' | 'red' | 'grey' }) {
  const look = { teal: 'bg-[#dcf1ee] text-[#07605b]', amber: 'bg-[#fdeccf] text-[#7e4804]', red: 'bg-[#fde3e0] text-[#9c2415]', grey: 'bg-[#eceff0] text-[#4a5554]' }[tone]
  return <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${look}`}>{children}</span>
}

export function Stats({ items }: { items: [value: ReactNode, label: string][] }) {
  return (
    <dl className="grid grid-cols-2 gap-2 @lg:grid-cols-4">
      {items.map(([value, label]) => (
        <div key={label} className="flex flex-col-reverse justify-end rounded-2xl bg-gradient-to-br from-white to-[#eaf5f4] p-3 ring-1 ring-black/5">
          <dt className="text-xs leading-snug text-[#5d6b6a]">{label}</dt>
          <dd className="text-xl font-semibold tracking-tight text-[#10201f] tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** The stages of a visit, trip or order. */
export function Track({ stages, at }: { stages: string[]; at: number }) {
  return (
    <ol className="flex flex-col">
      {stages.map((stage, i) => (
        <li key={stage} className="relative flex gap-3 pb-3 last:pb-0">
          {i < stages.length - 1 && <span className={`absolute top-6 bottom-0 left-[11px] w-0.5 transition-colors duration-700 ${i < at ? 'bg-[#0b7a75]' : 'bg-black/10'}`} />}
          <span className={`flex size-6 shrink-0 items-center justify-center rounded-full transition-colors duration-500 ${i < at ? 'bg-[#0b7a75] text-white' : i === at ? `bg-[#f2a541] ${s.beat}` : 'bg-black/10'}`}>
            {i < at && <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />}
          </span>
          <span className={`pt-0.5 text-sm ${i <= at ? 'font-semibold text-[#10201f]' : 'text-[#5d6b6a]'}`}>
            {stage}
            {i < at && <span className="sr-only"> (done)</span>}
          </span>
        </li>
      ))}
    </ol>
  )
}

/** A one-time code in large figures. */
export function Code({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-2xl bg-[#082523] p-4 text-center text-white">
      <p className="text-[13px] text-white/75">{label}</p>
      <p className="mt-1.5 flex justify-center gap-2" aria-label={value.split('').join(' ')}>
        {value.split('').map((n, i) => (
          <span key={i} aria-hidden="true" className="flex h-12 w-10 items-center justify-center rounded-lg bg-white/12 text-2xl font-semibold tabular-nums">
            {n}
          </span>
        ))}
      </p>
    </div>
  )
}

export const Empty = ({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) => (
  <div className="flex flex-col items-center gap-3 px-6 py-12 text-center text-sm text-[#5d6b6a]">
    <span className="flex size-14 items-center justify-center rounded-2xl bg-white ring-1 ring-black/5">
      <Icon className="size-6 text-[#0b6560]" aria-hidden="true" />
    </span>
    <p className="max-w-60 leading-relaxed">{children}</p>
  </div>
)

export const Screen = ({ children }: { children: ReactNode }) => <div className="flex flex-col gap-3">{children}</div>
/** Two columns on a wide device, one on a phone. */
export const Split = ({ children }: { children: ReactNode }) => <div className="grid items-start gap-3 @2xl:grid-cols-2">{children}</div>

export const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`

/* ---------- map ---------- */
const route: [number, number][] = [[42, 214], [42, 150], [118, 150], [118, 86], [214, 86], [214, 132], [300, 132], [300, 50], [358, 50]]
const lengths = route.slice(1).map(([x, y], i) => Math.hypot(x - route[i][0], y - route[i][1]))
const whole = lengths.reduce((a, b) => a + b, 0)
function pointAt(t: number) {
  let left = Math.min(Math.max(t, 0), 1) * whole
  for (let i = 0; i < lengths.length; i++) {
    if (left <= lengths[i]) {
      const k = left / lengths[i]
      return [route[i][0] + (route[i + 1][0] - route[i][0]) * k, route[i][1] + (route[i + 1][1] - route[i][1]) * k]
    }
    left -= lengths[i]
  }
  return route[route.length - 1]
}
const line = route.map(([x, y]) => `${x},${y}`).join(' ')

/** An invented town. `at` runs from 0 (start) to 1 (arrived). */
export function TownMap({ at, vehicle = 'car', from, to, tall }: { at: number; vehicle?: 'car' | 'ambulance'; from: string; to: string; tall?: boolean }) {
  const id = useId()
  const [x, y] = pointAt(at)
  const Vehicle = vehicle === 'ambulance' ? Ambulance : Car
  const End = vehicle === 'ambulance' ? Hospital : House
  return (
    <div className={`relative overflow-hidden rounded-2xl bg-[#dfeceb] ring-1 ring-black/8 ${tall ? 'aspect-[4/3] @2xl:aspect-[16/9]' : 'aspect-[16/10] @2xl:aspect-[16/8]'}`} role="img" aria-label={`Sample map from ${from} to ${to}, ${Math.round(at * 100)} percent of the way`}>
      <svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
        <defs>
          <linearGradient id={id} x1="0" x2="1"><stop stopColor="#0b7a75" /><stop offset="1" stopColor="#14b3aa" /></linearGradient>
        </defs>
        <path d="M-10 236 C80 196 120 250 220 214 S360 170 420 200 V260 H-10Z" fill="#b9dce8" />
        <rect x="136" y="164" width="60" height="38" rx="8" fill="#c3dfc4" /><rect x="236" y="18" width="46" height="50" rx="8" fill="#c3dfc4" />
        <g stroke="#fff" strokeWidth="13" strokeLinecap="round" fill="none">
          <path d="M42 -10V260M118 -10V214M214 -10V206M300 -10V190M-10 50H410M-10 86H214M-10 150H410M118 132H410" />
        </g>
        <g fill="#cfdfde">
          {[[58, 60, 44, 18], [58, 98, 44, 40], [134, 8, 62, 32], [134, 98, 62, 24], [230, 80, 54, 40], [316, 62, 60, 58], [316, 8, 60, 32], [6, 8, 24, 32], [6, 98, 24, 40], [58, 8, 44, 32], [230, 160, 54, 22]].map(([a, b, w, h], i) => <rect key={i} x={a} y={b} width={w} height={h} rx="5" />)}
        </g>
        <polyline points={line} fill="none" stroke="#0b7a75" strokeOpacity=".25" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        <polyline points={line} fill="none" stroke={`url(#${id})`} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${at} 2`} className={s.route} />
      </svg>
      <Pin x={route[0][0]} y={route[0][1]} icon={MapPin} label={from} />
      <Pin x={route[route.length - 1][0] - 14} y={route[route.length - 1][1]} icon={End} label={to} end />
      <span className={`absolute z-10 flex size-10 -translate-1/2 items-center justify-center rounded-full bg-[#f2a541] text-[#2b1a02] shadow-lg ring-4 ring-white ${s.mover}`} style={{ left: `${x / 4}%`, top: `${y / 2.5}%` }}>
        <Vehicle className="size-5" aria-hidden="true" />
      </span>
    </div>
  )
}
function Pin({ x, y, icon: Icon, label, end }: { x: number; y: number; icon: LucideIcon; label: string; end?: boolean }) {
  return (
    <span className={`absolute flex items-center gap-1 rounded-full bg-[#082523] py-1 pr-2.5 pl-1.5 text-[11px] font-semibold whitespace-nowrap text-white shadow ${end ? '-translate-x-full' : ''} -translate-y-1/2`} style={{ left: `${x / 4 + (end ? 7 : 6)}%`, top: `${y / 2.5 + (end ? -11 : 5)}%` }}>
      <Icon className="size-3.5 text-[#f2a541]" aria-hidden="true" />
      {label}
    </span>
  )
}
