'use client'

import { Accessibility, BellRing, Building2, CalendarCheck, Check, ClipboardList, Clock3, Footprints, House, Languages, Megaphone, MessageCircleQuestion, MonitorCheck, Navigation, Stethoscope, Ticket, TimerReset, Tv, UserPlus, UserRound, Users } from 'lucide-react'
import type { Api, Demo } from '@/services/shared/types'
import { Btn, Card, Chip, Empty, Face, Label, Pill, Row, Screen, Split, Stats, Tile, Title, rupees } from '@/services/shared/ui'

const clinics = [
  { id: 'green', name: 'Green Lane Clinic', doctor: 'Dr. Vikram Shah', far: '1.4 km', fee: 500 },
  { id: 'city', name: 'City Family Clinic', doctor: 'Dr. Leela Nair', far: '2.1 km', fee: 450 },
]
type Entry = { token: string; name: string; from: 'App' | 'Walk-in'; state: 'waiting' | 'inside' | 'done'; here: boolean }
type S = { clinic: string; slot: string; asked: boolean; confirmed: boolean; queue: Entry[]; walkIns: number; late: number; lateSaid: boolean; leaving: boolean; here: boolean; called: boolean; seen: boolean; reminder: boolean; needs: string[]; questions: string[]; held: boolean }
type P = Api<S>
const ME = 'Meera Sen'
const help = [['Wheelchair at the door', Accessibility], ['Someone who speaks Bengali', Languages]] as const
const topics = ['Is the dose still right?', 'Can she walk every day?', 'When is the next test?']
const flip = (list: string[], x: string) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x])
const waiting = (s: S) => s.queue.filter((q) => q.state === 'waiting')
const ahead = (s: S) => Math.max(0, waiting(s).findIndex((q) => q.name === ME))
const minutes = (s: S) => ahead(s) * 9 + s.late

/** Calls the next person who is in the clinic. */
function callNext(d: S) {
  const inside = d.queue.find((q) => q.state === 'inside')
  if (inside) inside.state = 'done'
  const next = d.queue.find((q) => q.state === 'waiting' && (q.name !== ME || q.here))
  if (!next) return
  next.state = 'inside'
  if (next.name === ME) d.called = true
}

function Book({ s, set, send, open }: P) {
  if (s.asked)
    return (
      <Screen>
        <Card glow={s.confirmed}><Row left={<Tile icon={s.confirmed ? Ticket : Clock3} tone={s.confirmed ? 'teal' : 'amber'} />} title={s.confirmed ? 'Confirmed. Your token is A-14' : 'Waiting for the clinic'} sub={`Green Lane Clinic, today ${s.slot}`} /></Card>
        <Btn tone="soft" disabled={!s.confirmed} onClick={() => open('patient', 'queue')}><Users className="size-4" />Follow the live queue</Btn>
      </Screen>
    )
  return (
    <Screen>
      <Title sub="Times come from each clinic’s own system.">Clinics near you</Title>
      <Split>
        {clinics.map((c) => (
          <Card key={c.id} glow={s.clinic === c.id} className="flex flex-col gap-3">
            <Row left={<Tile icon={Building2} />} title={c.name} sub={`${c.doctor} · ${c.far}`} right={<span className="text-sm font-semibold">{rupees(c.fee)}</span>} />
            {s.clinic === c.id ? <div className="flex flex-wrap gap-1.5">{['11:20', '12:10', '12:40'].map((t) => <Chip key={t} g={t === '12:10' && c.id === s.clinic ? 'slot' : undefined} on={s.slot === t} onClick={() => set((d) => { d.slot = t })}>{t}</Chip>)}</div>
              : <Btn g={c.id === 'green' ? 'clinic' : undefined} tone="soft" onClick={() => set((d) => { d.clinic = c.id; d.slot = '' })}>See open times</Btn>}
          </Card>
        ))}
      </Split>
      {s.slot && (
        <Card why={1} glow={s.needs.length > 0} className="flex flex-col gap-3">
          <Title sub="The front desk prepares it before you arrive.">Does she need help on the day?</Title>
          {help.map(([text, Icon], i) => <Btn key={text} g={i ? undefined : 'needs'} tone={s.needs.includes(text) ? 'soft' : 'line'} pressed={s.needs.includes(text)} onClick={() => set((d) => { d.needs = flip(d.needs, text) })}>{s.needs.includes(text) ? <Check className="size-4" /> : <Icon className="size-4" />}{text}</Btn>)}
        </Card>
      )}
      {s.slot && <Btn g="ask" onClick={() => { set((d) => { d.asked = true }); send('patient', 'desk', `Booking request, ${s.slot}`) }}>Ask for {s.slot} for {ME}</Btn>}
    </Screen>
  )
}

function Ring({ n, of }: { n: number; of: number }) {
  return (
    <div className="relative mx-auto size-44">
      <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden="true"><circle cx="50" cy="50" r="43" fill="none" stroke="#dcebea" strokeWidth="8" /><circle cx="50" cy="50" r="43" fill="none" stroke={n ? '#0b7a75' : '#f2a541'} strokeWidth="8" strokeLinecap="round" pathLength={1} strokeDasharray={`${1 - n / Math.max(of, 1)} 2`} className="transition-[stroke-dasharray] duration-1000" /></svg>
      <p className="absolute inset-0 flex flex-col items-center justify-center"><span className="text-5xl font-semibold tracking-tight tabular-nums">{n}</span><span className="text-[13px] text-[#5d6b6a]">{n === 1 ? 'person ahead' : 'people ahead'}</span></p>
    </div>
  )
}

function Queue({ s, set, send }: P) {
  if (!s.confirmed) return <Empty icon={Users}>Your live place in the queue shows here after the clinic confirms.</Empty>
  if (s.seen) return <Card glow><Row left={<Tile icon={Check} />} title="Visit complete" sub="Your visit notes are in your history." /></Card>
  if (s.called) return <Card glow className="py-8 text-center"><BellRing className="mx-auto size-10 text-[#c77a12]" aria-hidden="true" /><p className="mt-3 text-2xl font-semibold">Token A-14, please go in</p><p className="mt-1 text-sm text-[#5d6b6a]">Room 2, Dr. Vikram Shah</p></Card>
  return (
    <Split>
      <Card glow className="py-5"><Ring n={ahead(s)} of={4} /><p className="mt-3 text-center text-sm"><b>About {minutes(s)} minutes.</b> Token A-14</p></Card>
      <div className="flex flex-col gap-3">
        {s.lateSaid && <Card><Row left={<Tile icon={Megaphone} tone="amber" />} title="The doctor is 10 minutes late" sub="Your leaving time has moved too." /></Card>}
        <Card><Row left={<Tile icon={Navigation} />} title={s.here ? 'You are checked in' : s.leaving ? 'You are on the way' : minutes(s) <= 30 ? 'Leave now' : `Leave in ${minutes(s) - 20} minutes`} sub="Green Lane Clinic is 12 minutes away" /></Card>
        <Btn g="leave" disabled={s.leaving} onClick={() => { set((d) => { d.leaving = true }); send('patient', 'desk', 'Token A-14 is on the way') }}><Footprints className="size-4" />{s.leaving ? 'The clinic knows you are coming' : 'I am on my way'}</Btn>
        <Card why={2} glow={s.questions.length > 0} className="flex flex-col gap-2.5">
          <Title sub="The doctor sees them before you sit down.">What do you want to ask?</Title>
          {topics.map((q, i) => <Btn key={q} g={i ? undefined : 'question'} tone={s.questions.includes(q) ? 'soft' : 'line'} pressed={s.questions.includes(q)} onClick={() => { set((d) => { d.questions = flip(d.questions, q) }); if (!s.questions.includes(q)) send('patient', 'desk', 'A question for the doctor') }}>{s.questions.includes(q) ? <Check className="size-4" /> : <MessageCircleQuestion className="size-4" />}{q}</Btn>)}
        </Card>
        {!s.here && (
          <Card why={3} glow={s.held} className="flex flex-col gap-3">
            <Row left={<Tile icon={TimerReset} tone="amber" />} title={s.held ? 'Your token is kept' : 'Stuck in traffic?'} sub={s.held ? 'The next person goes in first. You follow when you arrive.' : 'Tell the clinic, and keep your token.'} />
            {!s.held && <Btn tone="soft" onClick={() => { set((d) => { d.held = true }); send('patient', 'desk', 'A-14 is 10 minutes behind') }}>I am 10 minutes behind</Btn>}
          </Card>
        )}
      </div>
    </Split>
  )
}
function History({ s, set, send }: P) {
  if (!s.seen) return <Empty icon={ClipboardList}>Notes from each visit are kept here, for every member of the family.</Empty>
  return (
    <Screen>
      <Card glow><Row left={<Tile icon={Stethoscope} />} title="General check-up" sub="Dr. Vikram Shah, today · blood pressure 126/80" right={<Pill>New</Pill>} /></Card>
      {s.questions.length > 0 && <Card><Row left={<Tile icon={MessageCircleQuestion} />} title="Your questions were answered" sub={s.questions.join(' ')} /></Card>}
      <Card><Row left={<Tile icon={CalendarCheck} tone="amber" />} title="Next check in 3 months" sub="Suggested by the doctor" /><Btn g="remind" className="mt-3 w-full" disabled={s.reminder} onClick={() => { set((d) => { d.reminder = true }); send('patient', 'desk', 'Next check-up reminder set') }}>{s.reminder ? 'Reminder is set' : 'Remind us'}</Btn></Card>
    </Screen>
  )
}

function Desk({ s, set, send }: P) {
  const inside = s.queue.find((q) => q.state === 'inside')
  const next = s.queue.find((q) => q.state === 'waiting' && (q.name !== ME || q.here))
  return (
    <Screen>
      <Stats items={[[waiting(s).length, 'waiting'], [s.queue.filter((q) => q.state === 'done').length + 9, 'seen today'], ['9 min', 'average visit'], [s.late ? `${s.late} min` : 'On time', 'doctor']]} />
      <div className="grid gap-2 @lg:grid-cols-3">
        <Btn g="next" disabled={!next && !inside} onClick={() => { set(callNext); send('desk', 'patient', next?.name === ME ? 'Token A-14, please go in' : 'The queue moved') }}><Megaphone className="size-4" />{next ? `Call ${next.token}` : 'Finish the visit'}</Btn>
        <Btn g="late" tone="amber" disabled={s.lateSaid} onClick={() => { set((d) => { d.late = 10; d.lateSaid = true }); send('desk', 'patient', 'Doctor is 10 minutes late') }}><Clock3 className="size-4" />{s.lateSaid ? 'Everyone was told' : 'Doctor is late'}</Btn>
        <Btn g="finish" tone="soft" disabled={!s.called || s.seen} onClick={() => { set((d) => { d.seen = true; d.queue.forEach((q) => { if (q.name === ME) q.state = 'done' }) }); send('desk', 'patient', 'Visit notes saved') }}><Check className="size-4" />Finish A-14</Btn>
      </div>
      <Card className="flex flex-col gap-1 p-2">
        {s.queue.map((q) => (
          <div key={q.token} className={`rounded-xl p-2 transition-colors ${q.name === ME ? 'bg-[#fdf3e0]' : ''} ${q.state === 'done' ? 'opacity-55' : ''}`}>
            <Row left={<span className="flex h-10 w-14 items-center justify-center rounded-lg bg-[#e0f1ef] text-sm font-semibold text-[#07605b] tabular-nums">{q.token}</span>} title={q.name} sub={q.from === 'App' ? (q.here ? 'Booked in the app, here' : q.name === ME && s.held ? '10 minutes behind, token kept' : 'Booked in the app, not here yet') : 'Walk-in, here'}
              right={q.state === 'waiting' && !q.here ? <Btn g={q.name === ME ? 'checkin' : undefined} tone="soft" label={`Check in ${q.name}`} onClick={() => { set((d) => { const x = d.queue.find((y) => y.token === q.token)!; x.here = true; if (x.name === ME) d.here = true }); send('desk', 'patient', 'You are checked in') }}>Check in</Btn> : <Pill tone={q.state === 'inside' ? 'amber' : q.state === 'done' ? 'grey' : 'teal'}>{{ waiting: 'Waiting', inside: 'With doctor', done: 'Done' }[q.state]}</Pill>} />
          </div>
        ))}
      </Card>
    </Screen>
  )
}

function Requests({ s, set, send, open }: P) {
  if (!s.asked) return <Empty icon={CalendarCheck}>Online requests reach the front desk here.</Empty>
  return (
    <Card glow={!s.confirmed} className="flex flex-col gap-3">
      <Row left={<Face name={ME} />} title={`${ME}, 60`} sub={`Check-up, today ${s.slot} · booked by Arjun`} right={<Pill tone={s.confirmed ? 'teal' : 'amber'}>{s.confirmed ? 'A-14' : 'New'}</Pill>} />
      {s.needs.map((x) => <p key={x} className="flex items-center gap-2 rounded-xl bg-[#fdf0db] px-3 py-2.5 text-sm font-semibold text-[#7e4804]"><Accessibility className="size-4.5 shrink-0" aria-hidden="true" />Prepare: {x.toLowerCase().replace('bengali', 'Bengali')}</p>)}
      <Btn g="confirm" disabled={s.confirmed} onClick={() => { set((d) => { d.confirmed = true; d.queue.push({ token: 'A-14', name: ME, from: 'App', state: 'waiting', here: false }) }); send('desk', 'patient', 'Confirmed, token A-14'); open('desk', 'queue') }}><Check className="size-4" />{s.confirmed ? 'Confirmed' : 'Confirm and give a token'}</Btn>
    </Card>
  )
}

function WalkIn({ s, set, send, open }: P) {
  const names = ['Omar Farooq', 'Lata Joshi', 'Peter Lobo']
  const name = names[s.walkIns % names.length]
  return (
    <Screen>
      <Title sub="Walk-ins and app bookings stand in one line.">Someone is at the counter</Title>
      <Card className="flex flex-col gap-3">
        <Row left={<Face name={name} />} title={name} sub="No booking, cough for two days" />
        <Btn g="walkin" disabled={s.walkIns > 2} onClick={() => { set((d) => { d.queue.push({ token: `W-${d.walkIns + 3}`, name, from: 'Walk-in', state: 'waiting', here: true }); d.walkIns += 1 }); send('desk', 'patient', 'A walk-in joined behind you'); open('desk', 'queue') }}><UserPlus className="size-4" />Give a token</Btn>
      </Card>
    </Screen>
  )
}

function Room({ s }: P) {
  const inside = s.queue.find((q) => q.state === 'inside')
  return (
    <div className="rounded-3xl bg-[#082523] p-5 text-white">
      <p className="text-sm text-white/75">Waiting room screen</p>
      <p className="mt-3 text-center text-sm text-[#f6c27a]">Now with the doctor</p>
      <p className="text-center text-6xl font-semibold tracking-tight tabular-nums">{inside?.token ?? '–'}</p>
      <div className="mt-5 grid grid-cols-3 gap-2 text-center">{waiting(s).slice(0, 3).map((q) => <p key={q.token} className="rounded-xl bg-white/10 py-3 text-xl font-semibold tabular-nums">{q.token}</p>)}</div>
      <p className="mt-4 text-center text-sm text-white/75">{s.late ? 'The doctor is 10 minutes late today.' : 'Only tokens are shown, never names.'}</p>
    </div>
  )
}

export const demo: Demo<S> = {
  slug: 'clinic-visit',
  roles: [
    { key: 'patient', name: 'Patient', who: 'Arjun Sen', icon: UserRound, modes: ['mobile', 'web'], apps: [
      { key: 'book', name: 'Book', icon: House, Body: Book },
      { key: 'queue', name: 'Queue', icon: Users, Body: Queue, badge: (s) => (s.called && !s.seen ? 1 : 0) },
      { key: 'history', name: 'History', icon: ClipboardList, Body: History, badge: (s) => (s.seen && !s.reminder ? 1 : 0) },
    ] },
    { key: 'desk', name: 'Front desk', who: 'Green Lane Clinic', icon: MonitorCheck, modes: ['desktop', 'web'], apps: [
      { key: 'queue', name: 'Live queue', icon: Users, Body: Desk },
      { key: 'requests', name: 'Requests', icon: CalendarCheck, Body: Requests, badge: (s) => (s.asked && !s.confirmed ? 1 : 0) },
      { key: 'walkin', name: 'Walk-in', icon: UserPlus, Body: WalkIn },
      { key: 'room', name: 'Room screen', icon: Tv, Body: Room },
    ] },
  ],
  seed: () => ({ clinic: '', slot: '', asked: false, confirmed: false, walkIns: 0, late: 0, lateSaid: false, leaving: false, here: false, called: false, seen: false, reminder: false, needs: [], questions: [], held: false, queue: [
    { token: 'A-11', name: 'Sunita Roy', from: 'App', state: 'inside', here: true }, { token: 'W-2', name: 'Imran Khan', from: 'Walk-in', state: 'waiting', here: true }, { token: 'A-12', name: 'Neha Rao', from: 'App', state: 'waiting', here: true },
  ] }),
  steps: [
    { role: 'patient', app: 'book', at: 'clinic', say: 'Arjun has one lunch break to take his mother for a check-up. Choose a clinic.', done: (s) => Boolean(s.clinic) },
    { role: 'patient', app: 'book', at: 'slot', say: 'Pick a time that fits the break.', done: (s) => Boolean(s.slot) },
    { role: 'patient', app: 'book', at: 'needs', say: 'His mother cannot walk far. Tell the clinic what she needs before she arrives.', done: (s) => s.needs.length > 0 || s.asked },
    { role: 'patient', app: 'book', at: 'ask', say: 'Send the request to the clinic.', done: (s) => s.asked },
    { role: 'desk', app: 'requests', at: 'confirm', say: 'The front desk receives the request. Confirm it in one step, with no phone call.', done: (s) => s.confirmed },
    { role: 'desk', app: 'walkin', at: 'walkin', say: 'Someone walks in without a booking. Put them in the same line.', done: (s) => s.walkIns > 0 },
    { role: 'desk', app: 'queue', at: 'next', say: 'Call the next patient, and watch the number on Arjun’s phone.', done: (s) => s.queue.some((q) => q.token === 'A-11' && q.state === 'done') },
    { role: 'desk', app: 'queue', at: 'late', say: 'The doctor is running late. Tell everyone at once.', done: (s) => s.lateSaid },
    { role: 'patient', app: 'queue', at: 'question', say: 'Use the wait. Choose what you want to ask, and the doctor sees it first.', done: (s) => s.questions.length > 0 || s.leaving || s.seen },
    { role: 'patient', app: 'queue', at: 'leave', say: 'Arjun knew before leaving home. Now it is time to go.', done: (s) => s.leaving },
    { role: 'desk', app: 'queue', at: 'checkin', say: 'They arrive. Check them in.', done: (s) => s.here },
    { role: 'desk', app: 'queue', at: 'next', say: 'Call the next patient again.', done: (s) => s.queue.some((q) => q.token === 'A-12' && q.state !== 'waiting') },
    { role: 'desk', app: 'queue', at: 'next', say: 'Call token A-14.', done: (s) => s.called },
    { role: 'desk', app: 'queue', at: 'finish', say: 'The visit is over. The notes go to the family’s history.', done: (s) => s.seen },
    { role: 'patient', app: 'history', at: 'remind', say: 'Everything is saved. Set a reminder for the next check-up.', done: (s) => s.reminder },
  ],
  commands: [
    { say: 'Call the next patient', match: /next|call/i, run: ({ set, send, open }) => { set(callNext); send('desk', 'patient', 'The queue moved'); open('desk', 'queue'); return 'The next patient is called.' } },
    { say: 'Tell everyone the doctor is late', match: /late|delay/i, run: ({ set, send, open }) => { set((d) => { d.late = 10; d.lateSaid = true }); send('desk', 'patient', 'Doctor is 10 minutes late'); open('desk', 'queue'); return 'Everyone waiting was told about the 10 minute delay.' } },
    { say: 'Show the waiting room screen', match: /screen|room/i, run: ({ open }) => { open('desk', 'room'); return 'This is what the waiting room sees.' } },
  ],
  finale: { title: 'Seen by the doctor, and back at work on time.', text: 'The phone and the front desk showed the same queue the whole time. Nobody guessed, and nobody called to ask.' },
}
