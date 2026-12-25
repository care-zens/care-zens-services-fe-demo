'use client'

import { Baby, BadgeCheck, BellRing, BriefcaseMedical, CalendarDays, Car, Check, ClipboardList, DoorOpen, FileText, HeartPulse, House, KeyRound, MapPin, Navigation, PersonStanding, ShieldCheck, Stethoscope, Thermometer, UserRound, Users } from 'lucide-react'
import type { Api, Demo } from '@/services/shared/types'
import { Btn, Card, Chip, Code, Empty, Face, Label, Pill, Row, Screen, Split, Stats, Tile, Title, TownMap, Track, rupees } from '@/services/shared/ui'

const people = [
  { id: 'Kamala Sen', sub: 'Grandmother, 81', icon: PersonStanding },
  { id: 'Tuli Sen', sub: 'Daughter, 4', icon: Baby },
]
const CODE = '7316'
type S = { who: string; when: string; need: string; asked: boolean; accepted: boolean; confirmed: boolean; going: boolean; road: number; arrived: boolean; matched: boolean; vitals: string[]; summary: boolean; shared: boolean; bag: boolean; told: boolean; feels: string }
type P = Api<S>
const readings = [
  { id: 'bp', name: 'Blood pressure', value: '134/84', icon: HeartPulse },
  { id: 'temp', name: 'Temperature', value: '98.4 °F', icon: Thermometer },
]

const bags: Record<string, string[]> = {
  'Knee pain': ['Elastic bandage', 'Pain relief gel'],
  Weakness: ['Sugar meter', 'Oxygen meter'],
  Fever: ['Oxygen meter', 'Fever test kit'],
  'Regular check': ['Sugar meter', 'Weighing scale'],
}

function Request({ s, set, send, open }: P) {
  if (s.accepted && !s.confirmed)
    return (
      <Screen>
        <Card glow className="flex flex-col items-center gap-3 py-6 text-center">
          <Face name="Dr. Nikhil Menon" size={84} />
          <Title sub="General physician, Green Lane Clinic">Dr. Nikhil Menon can come</Title>
          <Pill><BadgeCheck className="size-3.5" />Registration checked</Pill>
          <p className="text-3xl font-semibold">{rupees(900)}</p>
          <p className="text-[13px] text-[#5d6b6a]">Full visit fee, travel included</p>
        </Card>
        <Card why={3} glow={s.told} className="flex flex-col gap-3">
          <Row left={<Tile icon={BellRing} tone="amber" />} title={s.told ? 'Arjun will be told' : 'Not at home yourself?'} sub={s.told ? 'When the doctor arrives, and when the doctor leaves.' : 'Let someone you trust know who comes and goes.'} />
          {!s.told && <Btn tone="soft" onClick={() => { set((d) => { d.told = true }); send('patient', 'doctor', 'Arjun follows this visit') }}>Tell Arjun</Btn>}
        </Card>
        <Btn g="confirm" onClick={() => { set((d) => { d.confirmed = true }); send('patient', 'doctor', 'Family confirmed the visit'); open('patient', 'track') }}>Confirm the visit</Btn>
        <Btn tone="line" onClick={() => set((d) => { d.accepted = false; d.asked = false })}>Ask for another doctor</Btn>
      </Screen>
    )
  if (s.asked) return <Card glow><Row left={<Tile icon={s.confirmed ? Check : Stethoscope} />} title={s.confirmed ? 'Your visit is confirmed' : 'Asking doctors near you'} sub={`${s.who}, ${s.when.toLowerCase()}`} /></Card>
  return (
    <Screen>
      <Label>Who needs care?</Label>
      <Split>
        {people.map((p) => <button key={p.id} type="button" data-g={p.id === 'Kamala Sen' ? 'who' : undefined} aria-pressed={s.who === p.id} onClick={() => set((d) => { d.who = p.id })} className="rounded-2xl text-left"><Card glow={s.who === p.id}><Row left={<Tile icon={p.icon} tone={s.who === p.id ? 'teal' : 'grey'} />} title={p.id} sub={p.sub} right={s.who === p.id && <Check className="size-5 text-[#0b6560]" />} /></Card></button>)}
      </Split>
      <Label>What is it about?</Label>
      <div className="flex flex-wrap gap-1.5">{['Knee pain', 'Weakness', 'Fever', 'Regular check'].map((n) => <Chip key={n} on={s.need === n} onClick={() => set((d) => { d.need = n })}>{n}</Chip>)}</div>
      <Label>When?</Label>
      <div className="flex flex-wrap gap-1.5">{['This evening', 'Tomorrow morning'].map((w) => <Chip key={w} on={s.when === w} onClick={() => set((d) => { d.when = w })}>{w}</Chip>)}</div>
      <Btn g="ask" disabled={!s.who} onClick={() => { set((d) => { d.asked = true }); send('patient', 'doctor', 'Home visit request') }}>Ask for a doctor</Btn>
      <p className="text-center text-xs text-[#5d6b6a]">For care that can wait. In an emergency, call your local emergency number.</p>
    </Screen>
  )
}

function Follow({ s }: P) {
  if (!s.confirmed) return <Empty icon={Navigation}>After you confirm, watch the doctor’s arrival here.</Empty>
  if (s.matched) return <Card glow><Row left={<Tile icon={ShieldCheck} />} title="The code matched" sub="Dr. Menon is with your grandmother." /></Card>
  return (
    <Split>
      <TownMap at={s.road} from="Clinic" to="Home" tall />
      <div className="flex flex-col gap-3">
        <Card><Row left={<Face name="Dr. Nikhil Menon" />} title={s.arrived ? 'The doctor is at your door' : s.going ? 'The doctor is on the way' : 'The doctor leaves soon'} sub={s.going && !s.arrived ? `About ${Math.max(1, Math.round((1 - s.road) * 12))} minutes` : 'White car, ends in 42'} /></Card>
        <Code value={CODE} label="Your visit code. The doctor must know it" />
        <p className="text-center text-[13px] text-[#5d6b6a]">If the code does not match, do not open the door.</p>
        {s.told && <Card><Row left={<Tile icon={BellRing} tone="amber" />} title="Arjun follows this visit" sub="He is told when the doctor arrives and leaves." /></Card>}
      </div>
    </Split>
  )
}
function Timeline({ s, set, send }: P) {
  return (
    <Screen>
      {s.summary && (
        <Card glow className="flex flex-col gap-3">
          <Row left={<Tile icon={FileText} />} title={`Home visit for ${s.who}`} sub={`${s.need}. Blood pressure 134/84. Gentle exercise, warm compress, review in 2 weeks.`} />
          <Btn g="share" disabled={s.shared} onClick={() => { set((d) => { d.shared = true }); send('patient', 'doctor', 'Shared with the family') }}><Users className="size-4" />{s.shared ? 'Your brother can see it too' : 'Share with my brother'}</Btn>
        </Card>
      )}
      {s.shared && (
        <Card why={2} glow={!s.feels} className="flex flex-col gap-3">
          <Row left={<Tile icon={HeartPulse} tone="amber" />} title={s.feels ? 'Dr. Menon has your answer' : 'Two days later: how is the knee?'} sub={s.feels === 'Worse' ? 'The doctor will call you today.' : s.feels ? 'No extra visit is needed now. The next check stays in 2 weeks.' : 'Dr. Menon asks. One tap is enough.'} />
          <div className="grid grid-cols-3 gap-2">{['Better', 'Same', 'Worse'].map((x) => <Btn key={x} g={x === 'Better' ? 'feels' : undefined} tone={s.feels === x ? 'solid' : 'soft'} pressed={s.feels === x} className="px-2" onClick={() => { set((d) => { d.feels = x }); send('patient', 'doctor', `Two days later: ${x.toLowerCase()}`) }}>{x}</Btn>)}</div>
        </Card>
      )}
      <Label>Family health timeline</Label>
      {[['Clinic check-up', 'Meera Sen, last week'], ['Video visit', 'Ashok Sen, two weeks ago']].map(([a, b]) => <Card key={a}><Row left={<Tile icon={ClipboardList} tone="grey" />} title={a} sub={b} /></Card>)}
    </Screen>
  )
}

function Requests({ s, set, send, open }: P) {
  if (!s.asked) return <Empty icon={House}>Requests from families near your clinic appear here.</Empty>
  return (
    <Screen>
      <Card glow={!s.accepted} className="flex flex-col gap-3">
        <Row left={<Face name={s.who} />} title={s.who} sub={`${s.need}, ${s.when.toLowerCase()}`} right={<Pill tone={s.confirmed ? 'teal' : 'amber'}>{s.confirmed ? 'Confirmed' : s.accepted ? 'Waiting' : 'New'}</Pill>} />
        <p className="flex items-center gap-2 text-sm"><MapPin className="size-4 text-[#0b6560]" aria-hidden="true" />2.3 km from your clinic, third floor, no lift</p>
        <Btn g="accept" disabled={s.accepted} onClick={() => { set((d) => { d.accepted = true }); send('doctor', 'patient', 'Dr. Menon can come') }}>{s.accepted ? 'Accepted' : `Accept for ${rupees(900)}`}</Btn>
      </Card>
      {s.confirmed && <Btn tone="soft" onClick={() => open('doctor', 'route')}><Navigation className="size-4" />Open the route</Btn>}
      <Card why={1} glow={s.confirmed && !s.bag} className="flex flex-col gap-3">
        <Row left={<Tile icon={BriefcaseMedical} tone="amber" />} title={`Your bag for: ${s.need.toLowerCase()}`} sub="Listed from what the family told you" right={s.bag && <Pill><Check className="size-3.5" />Packed</Pill>} />
        <ul className="grid grid-cols-2 gap-1.5 text-[13px] font-medium">{['Pressure cuff', 'Thermometer', ...bags[s.need]].map((x) => <li key={x} className="flex items-center gap-1.5 rounded-lg bg-[#eef6f5] px-2.5 py-2"><Check className={`size-3.5 shrink-0 ${s.bag ? 'text-[#0b6560]' : 'text-black/25'}`} strokeWidth={3} aria-hidden="true" />{x}</li>)}</ul>
        {!s.bag && <Btn g="bag" disabled={!s.confirmed} onClick={() => { set((d) => { d.bag = true }); send('doctor', 'patient', 'The bag is packed for this visit') }}>Everything is in the bag</Btn>}
      </Card>
    </Screen>
  )
}
function Route({ s, set, send, open }: P) {
  if (!s.confirmed) return <Empty icon={Navigation}>The address opens after the family confirms.</Empty>
  return (
    <Screen>
      <TownMap at={s.road} from="Clinic" to="Home" />
      <Card><Row left={<Tile icon={MapPin} />} title="12 Lake View, third floor" sub="Meera will open the door" /></Card>
      {!s.going ? <Btn g="go" onClick={() => { set((d) => { d.going = true }); send('doctor', 'patient', 'The doctor is on the way') }}><Car className="size-4" />Start driving</Btn>
        : <Btn g="arrive" disabled={s.arrived} tone={s.road >= 1 ? 'solid' : 'soft'} onClick={() => { set((d) => { d.arrived = true; d.road = 1 }); send('doctor', 'patient', 'The doctor is at your door'); open('doctor', 'visit') }}><DoorOpen className="size-4" />{s.arrived ? 'You are here' : 'I am at the door'}</Btn>}
    </Screen>
  )
}
function Visit({ s, set, send }: P) {
  if (!s.arrived) return <Empty icon={KeyRound}>At the door you say the visit code. Then the visit opens.</Empty>
  if (!s.matched)
    return (
      <Card glow className="flex flex-col gap-3">
        <Title sub="Say this code to the family. It must match the one on their phone.">Your code for this door</Title>
        <Code value={CODE} label="Visit code" />
        <Btn g="match" onClick={() => { set((d) => { d.matched = true }); send('doctor', 'patient', 'Code matched') }}><ShieldCheck className="size-4" />The family says it matches</Btn>
      </Card>
    )
  return (
    <Screen>
      <Row left={<Face name={s.who} />} title={`${s.who}`} sub={`${s.need} · allergies: none known`} />
      {readings.map((r) => {
        const on = s.vitals.includes(r.id)
        return <Card key={r.id} glow={on}><Row left={<Tile icon={r.icon} />} title={r.name} sub={on ? <span className="text-lg font-semibold text-[#10201f]">{r.value}</span> : 'Not measured yet'} right={!on && <Btn g={r.id} tone="soft" onClick={() => set((d) => { d.vitals.push(r.id) })}>Measure</Btn>} /></Card>
      })}
      <Btn g="summary" disabled={s.vitals.length < 2 || s.summary} onClick={() => { set((d) => { d.summary = true }); send('doctor', 'patient', 'Visit summary') }}><FileText className="size-4" />{s.summary ? 'Summary shared' : 'Sign the visit summary'}</Btn>
    </Screen>
  )
}
const Day = ({ s }: P) => (
  <Screen>
    <Stats items={[[s.summary ? 4 : 3, 'home visits'], ['18 km', 'driven'], ['26 min', 'average visit'], ['2', 'follow-ups']]} />
    {s.feels && <Card glow><Row left={<Tile icon={HeartPulse} />} title={`${s.who}: ${s.feels.toLowerCase()} after two days`} sub={s.feels === 'Worse' ? 'Call the family today' : 'No call needed'} /></Card>}
    <Card><Track stages={['Request accepted', 'Family confirmed', 'On the road', 'Code matched', 'Summary signed']} at={s.summary ? 5 : s.matched ? 4 : s.going ? 2 : s.confirmed ? 1 : 0} /></Card>
  </Screen>
)

export const demo: Demo<S> = {
  slug: 'doctor-home-visit',
  roles: [
    { key: 'patient', name: 'Family', who: 'Meera Sen', icon: UserRound, modes: ['mobile', 'web'], apps: [
      { key: 'ask', name: 'Ask', icon: House, Body: Request, badge: (s) => (s.accepted && !s.confirmed ? 1 : 0) },
      { key: 'track', name: 'Arrival', icon: Navigation, Body: Follow, badge: (s) => (s.arrived && !s.matched ? 1 : 0) },
      { key: 'timeline', name: 'Timeline', icon: ClipboardList, Body: Timeline, badge: (s) => (s.summary && !s.shared ? 1 : 0) },
    ] },
    { key: 'doctor', name: 'Doctor', who: 'Dr. Nikhil Menon', icon: Stethoscope, modes: ['mobile'], apps: [
      { key: 'requests', name: 'Requests', icon: House, Body: Requests, badge: (s) => (s.asked && !s.accepted ? 1 : 0) },
      { key: 'route', name: 'Route', icon: Navigation, Body: Route },
      { key: 'visit', name: 'Visit', icon: HeartPulse, Body: Visit },
      { key: 'day', name: 'My day', icon: CalendarDays, Body: Day },
    ] },
  ],
  seed: () => ({ who: '', when: 'This evening', need: 'Knee pain', asked: false, accepted: false, confirmed: false, going: false, road: 0, arrived: false, matched: false, vitals: [], summary: false, shared: false, bag: false, told: false, feels: '' }),
  live: (s) => s.going && !s.arrived && s.road < 1,
  tick: (d) => { d.road = Math.min(1, d.road + 0.12) },
  steps: [
    { role: 'patient', app: 'ask', at: 'who', say: 'Grandmother cannot manage the stairs. Tell us who needs care.', done: (s) => Boolean(s.who) },
    { role: 'patient', app: 'ask', at: 'ask', say: 'Ask for a doctor this evening.', done: (s) => s.asked },
    { role: 'doctor', app: 'requests', at: 'accept', say: 'A doctor from a nearby clinic receives the request. Accept the visit.', done: (s) => s.accepted },
    { role: 'patient', app: 'ask', at: 'confirm', say: 'You see the doctor, the registration and the full fee first. Then you decide.', done: (s) => s.confirmed },
    { role: 'doctor', app: 'requests', at: 'bag', say: 'The bag list follows from what the family said. Pack it before leaving.', done: (s) => s.bag || s.going },
    { role: 'doctor', app: 'route', at: 'go', say: 'The address opens only now. Start driving.', done: (s) => s.going },
    { role: 'doctor', app: 'route', at: 'arrive', say: 'The family watches the car come closer. Tell them you are at the door.', done: (s) => s.arrived },
    { role: 'doctor', app: 'visit', at: 'match', say: 'Say the code. It is the same on both phones, so everyone knows who is at the door.', done: (s) => s.matched },
    { role: 'doctor', app: 'visit', at: 'bp', say: 'Measure the blood pressure.', done: (s) => s.vitals.includes('bp') },
    { role: 'doctor', app: 'visit', at: 'temp', say: 'Measure the temperature.', done: (s) => s.vitals.includes('temp') },
    { role: 'doctor', app: 'visit', at: 'summary', say: 'Sign the summary. It goes straight to the family.', done: (s) => s.summary },
    { role: 'patient', app: 'timeline', at: 'share', say: 'It joined the family timeline. Share it with your brother.', done: (s) => s.shared },
    { role: 'patient', app: 'timeline', at: 'feels', say: 'Two days later the doctor asks how she is. Answer with one tap.', done: (s) => Boolean(s.feels) },
  ],
  commands: [{ say: 'Open the route', match: /route/i, run: ({ open }) => { open('doctor', 'route'); return 'Here is the route.' } }],
  finale: { title: 'She was seen in her own chair.', text: 'The family knew the doctor, the fee and the arrival time, and a matching code proved who was at the door.' },
}
