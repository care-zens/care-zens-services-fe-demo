'use client'

import { Activity, AlertTriangle, CalendarClock, CalendarPlus, Check, FileHeart, FileText, HeartPulse, House, Languages, ListChecks, Lock, Mic, MicOff, PenLine, Phone, PhoneOff, Pill as PillIcon, ShieldCheck, Star, Stethoscope, UserPlus, UserRound, Users, Video, PhoneCall } from 'lucide-react'
import type { Api, Demo } from '@/services/shared/types'
import { Btn, Card, Chip, Empty, Face, Label, Pill, Row, Screen, Split, Stats, Tile, Title, rupees } from '@/services/shared/ui'
import css from '@/services/shared/try.module.css'

const doctors = [
  { id: 'rao', name: 'Dr. Ananya Rao', field: 'General physician', fee: 400, langs: ['Hindi', 'English'], years: 12 },
  { id: 'das', name: 'Dr. Kabir Das', field: 'General physician', fee: 350, langs: ['Bengali', 'English'], years: 8 },
  { id: 'iyer', name: 'Dr. Meena Iyer', field: 'Child specialist', fee: 500, langs: ['Tamil', 'English'], years: 15 },
]
const medicines = [
  { id: 'para', name: 'Paracetamol 500 mg', how: 'After food, up to 3 times a day', days: 3, plan: { English: 'After food, if there is fever', Hindi: 'बुखार हो तो, खाने के बाद', Bengali: 'জ্বর থাকলে, খাওয়ার পরে' } },
  { id: 'ors', name: 'Oral rehydration salts', how: 'Small sips through the day', days: 2, plan: { English: 'Small sips through the day', Hindi: 'दिन भर थोड़ा-थोड़ा पिएँ', Bengali: 'সারা দিন অল্প অল্প করে' } },
  { id: 'amox', name: 'Amoxicillin 500 mg', how: 'Penicillin group', days: 5, stop: true },
]
const day = { English: ['Morning', 'Afternoon', 'Night'], Hindi: ['सुबह', 'दोपहर', 'रात'], Bengali: ['সকাল', 'দুপুর', 'রাত'] }
const tongues = [['English', 'en', 'English'], ['Hindi', 'hi', 'हिन्दी'], ['Bengali', 'bn', 'বাংলা']] as const
const symptoms = ['Fever', 'Body ache', 'Cough', 'Sore throat', 'Tired']

type S = {
  patient: 'Ashok Sen' | 'Riya Sen'
  lang: string
  doctor: string
  slot: string
  share: boolean
  booked: boolean
  fileOpen: boolean
  calling: boolean
  joined: boolean
  muted: boolean
  secs: number
  symptoms: string[]
  notes: string
  rx: string[]
  blocked: boolean
  signed: boolean
  sent: boolean
  follow: boolean
  slots: string[]
  ended: boolean
  brother: boolean
  voice: boolean
  planIn: keyof typeof day
}
type P = Api<S>

const clock = (n: number) => `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`

function Find({ s, set, send, open }: P) {
  if (s.booked)
    return (
      <Screen>
        <Card glow>
          <Row left={<Face name="Dr. Ananya Rao" ring={s.calling} />} title="Dr. Ananya Rao" sub={`Today, ${s.slot} · for ${s.patient}`} right={<Pill>{s.ended ? 'Done' : s.calling ? 'Calling' : 'Booked'}</Pill>} />
        </Card>
        <Card><Row left={<Tile icon={ShieldCheck} />} title="If the doctor does not join" sub="The refund terms are shown before you book, not after." /></Card>
        <Btn tone={s.calling ? 'solid' : 'soft'} onClick={() => open('patient', 'visit')}><Video className="size-4" />Go to the visit</Btn>
      </Screen>
    )
  const list = doctors.filter((d) => s.lang === 'Any' || d.langs.includes(s.lang))
  return (
    <Screen>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Language">
        {['Any', 'Hindi', 'Bengali', 'Tamil'].map((lang) => <Chip key={lang} on={s.lang === lang} onClick={() => set((d) => { d.lang = lang; d.doctor = '' })}>{lang === 'Any' ? <><Languages className="size-3.5" />Any language</> : lang}</Chip>)}
      </div>
      <Split>
        {list.map((d) => (
          <Card key={d.id} glow={s.doctor === d.id}>
            <Row left={<Face name={d.name} size={46} />} title={d.name} sub={`${d.field}, ${d.years} years`} right={<span className="text-right text-sm font-semibold">{rupees(d.fee)}</span>} />
            <p className="mt-2 flex items-center gap-1.5 text-[13px] text-[#07605b]"><ShieldCheck className="size-4" aria-hidden="true" />Registration checked · {d.langs.join(', ')}</p>
            {s.doctor === d.id ? (
              <div className="mt-3 flex flex-col gap-2">
                <Label>Open times tonight</Label>
                <div className="flex flex-wrap gap-1.5">{s.slots.map((time, i) => <Chip key={time} g={i === 1 ? 'slot' : undefined} on={s.slot === time} onClick={() => set((x) => { x.slot = time })}><span className="tabular-nums">{time}</span></Chip>)}</div>
              </div>
            ) : (
              <Btn g={d.id === 'rao' ? 'doctor' : undefined} tone="soft" className="mt-3 w-full" onClick={() => set((x) => { x.doctor = d.id; x.slot = '' })}>See open times</Btn>
            )}
          </Card>
        ))}
      </Split>
      {s.slot && (
        <Card glow className="flex flex-col gap-3">
          <Row title={`Tonight, ${s.slot}`} sub={`For ${s.patient}`} right={<span className="text-lg font-semibold">{rupees(doctors.find((d) => d.id === s.doctor)!.fee)}</span>} />
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm"><input type="checkbox" checked={s.share} onChange={() => set((d) => { d.share = !d.share })} className="size-5 accent-[#0b7a75]" />Share health history with this doctor</label>
          <Btn g="book" onClick={() => { set((d) => { d.booked = true }); send('patient', 'doctor', `Visit booked, ${s.slot}`) }}>Confirm. The full fee is {rupees(doctors.find((d) => d.id === s.doctor)!.fee)}</Btn>
          <p className="text-center text-xs text-[#5d6b6a]">Sample only. Nothing is paid or booked.</p>
        </Card>
      )}
    </Screen>
  )
}

function Voice({ on }: { on: boolean }) {
  return <span className={`flex h-7 items-center gap-1 text-[#7be3da] ${on ? css.voice : 'invisible'}`} aria-hidden="true">{Array.from({ length: 13 }, (_, i) => <i key={i} />)}</span>
}
function Call({ s, set, who, self }: P & { who: string; self: string }) {
  return (
    <div className="relative flex aspect-[4/5] flex-col items-center justify-center gap-4 overflow-hidden rounded-3xl bg-[radial-gradient(circle_at_50%_35%,#14645f,#061c1b_75%)] text-white @lg:aspect-[16/9]">
      <span className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-black/35 px-3 py-1.5 text-xs font-semibold tabular-nums"><i className="size-2 rounded-full bg-[#ff6b5e]" />{clock(s.secs)}</span>
      <span className="absolute top-3 right-3 flex items-center gap-1.5 rounded-full bg-black/35 px-3 py-1.5 text-xs font-semibold"><Lock className="size-3" />Private</span>
      <span className={`relative rounded-full ${s.joined ? css.ripple : ''}`}><Face name={who} size={104} /></span>
      <div className="text-center"><p className="text-lg font-semibold">{who}</p><p className="text-[13px] text-white/75">{!s.joined ? 'Waiting to join' : `Simulated call${s.brother ? ' with Arjun' : ''}${s.voice ? ', voice only' : ''}`}</p></div>
      <Voice on={s.joined} />
      <span className="absolute right-3 bottom-16 flex gap-1.5 rounded-2xl bg-black/35 p-2">{s.brother && <Face name="Arjun Sen" size={40} />}<Face name={self} size={40} /></span>
      <div className="absolute bottom-3 flex gap-2">
        <button type="button" aria-label={s.muted ? 'Turn the microphone on' : 'Turn the microphone off'} onClick={() => set((d) => { d.muted = !d.muted })} className="flex size-11 items-center justify-center rounded-full bg-white/18">{s.muted ? <MicOff className="size-5" /> : <Mic className="size-5" />}</button>
        <span className="flex size-11 items-center justify-center rounded-full bg-[#c9402e]" aria-hidden="true"><PhoneOff className="size-5" /></span>
      </div>
    </div>
  )
}

function Visit(api: P) {
  const { s, set, send } = api
  if (!s.booked) return <Empty icon={Video}>Book a doctor first. Your visit will appear here.</Empty>
  if (s.ended) return <Screen><Card glow><Row left={<Tile icon={Check} />} title="The visit is complete" sub={`${clock(s.secs)} with Dr. Ananya Rao`} /></Card><Btn onClick={() => api.open('patient', 'records')}><FileText className="size-4" />Open advice and prescription</Btn></Screen>
  if (s.joined) return <Screen><Call {...api} who="Dr. Ananya Rao" self={s.patient} />
    <Card why={1} glow={s.brother} className="flex flex-col gap-3">
      <Row left={<Face name="Arjun Sen" />} title={s.brother ? 'Arjun is on the call' : 'Add your brother to this call'} sub={s.brother ? 'He hears the advice from another city.' : 'He lives in another city. The doctor sees who is present.'} right={s.brother && <Pill><Check className="size-3.5" />Joined</Pill>} />
      {!s.brother && <Btn g="invite" onClick={() => { set((d) => { d.brother = true }); send('patient', 'doctor', 'Arjun joined the call') }}><UserPlus className="size-4" />Add Arjun</Btn>}
    </Card>
    <Card why={3} glow={s.voice} className="flex flex-col gap-3">
      <Row left={<Tile icon={PhoneCall} tone="amber" />} title={s.voice ? 'You continue by voice' : 'Weak connection?'} sub={s.voice ? 'Same visit, same doctor, same fee.' : 'Turn the picture off. The visit goes on.'} />
      <Btn tone="soft" onClick={() => { set((d) => { d.voice = !d.voice }); send('patient', 'doctor', s.voice ? 'Picture is on again' : 'The call continues by voice') }}>{s.voice ? 'Turn the picture on again' : 'Continue by voice'}</Btn>
    </Card>{s.notes && <Card><Row left={<Tile icon={PenLine} />} title="Dr. Rao is writing your advice" sub="You get it in plain words after the call." /></Card>}</Screen>
  return (
    <Screen>
      <Card glow={s.calling} className="flex flex-col items-center gap-3 py-7 text-center">
        <span className={`relative rounded-full ${s.calling ? css.ripple : ''}`}><Face name="Dr. Ananya Rao" size={84} /></span>
        <Title sub={s.calling ? 'The doctor is ready for you' : `Your visit is at ${s.slot}. The doctor is reading your history.`}>{s.calling ? 'Dr. Rao is calling' : 'You are in the waiting room'}</Title>
        <Btn g="join" disabled={!s.calling} className="w-full" onClick={() => { set((d) => { d.joined = true }); send('patient', 'doctor', 'Patient joined the call') }}><Video className="size-4" />Join the call</Btn>
      </Card>
      <Card><Row left={<Tile icon={ListChecks} />} title="Before the call" sub="Keep any medicines you take near you." /></Card>
    </Screen>
  )
}

function Records({ s, set, send, open }: P) {
  if (!s.signed) return <Empty icon={FileText}>Advice and prescriptions from your visits are kept here.</Empty>
  return (
    <Screen>
      <Card why={2} className="flex flex-col gap-3">
        <Title sub="The medicine name stays in English, as on the pack.">When to take what</Title>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Language of the day plan">{tongues.map(([key, , own]) => <Chip key={key} g={key === 'Hindi' ? 'plan' : undefined} on={s.planIn === key} onClick={() => set((d) => { d.planIn = key })}>{own}</Chip>)}</div>
        {medicines.filter((m) => s.rx.includes(m.id)).map((m) => (
          <div key={m.id} className="border-t border-black/6 pt-3">
            <p className="text-sm font-semibold">{m.name}</p>
            <div lang={tongues.find(([key]) => key === s.planIn)![1]}>
              <p className="text-[15px] text-[#3a4a49]">{m.plan?.[s.planIn]}</p>
              <p className="mt-2 grid grid-cols-3 gap-1.5 text-center text-sm font-semibold text-[#07605b]">{day[s.planIn].map((part) => <span key={part} className="rounded-lg bg-[#e0f1ef] py-2">{part}</span>)}</p>
            </div>
          </div>
        ))}
      </Card>
      <Split>
        <Card glow className="flex flex-col gap-3">
          <Row left={<Tile icon={FileHeart} />} title="Prescription" sub="Dr. Ananya Rao, today" right={<Pill><Check className="size-3.5" />Signed</Pill>} />
          {medicines.filter((m) => s.rx.includes(m.id)).map((m) => <Row key={m.id} className="border-t border-black/6 pt-3" left={<PillIcon className="size-5 text-[#0b6560]" aria-hidden="true" />} title={m.name} sub={`${m.how}, ${m.days} days`} />)}
          <Btn g="pharmacy" disabled={s.sent} onClick={() => { set((d) => { d.sent = true }); send('patient', 'doctor', 'Prescription sent to a pharmacy') }}>{s.sent ? <><Check className="size-4" />Sent to a pharmacy nearby</> : 'Send to a pharmacy nearby'}</Btn>
        </Card>
        <Card className="flex flex-col gap-3">
          <Row left={<Tile icon={Stethoscope} />} title="Advice from the visit" sub={s.notes} />
          <Btn g="follow" tone="soft" disabled={s.follow} onClick={() => { set((d) => { d.follow = true }); send('patient', 'doctor', 'Follow-up booked in 3 days'); open('patient', 'records') }}><CalendarPlus className="size-4" />{s.follow ? 'Follow-up booked, in 3 days' : 'Book a follow-up with Dr. Rao'}</Btn>
        </Card>
      </Split>
    </Screen>
  )
}

function Family({ s, set }: P) {
  return (
    <Screen>
      <Label>Who is this visit for?</Label>
      {(['Ashok Sen', 'Riya Sen'] as const).map((name) => (
        <button key={name} type="button" disabled={s.booked} aria-pressed={s.patient === name} onClick={() => set((d) => { d.patient = name })} className="text-left disabled:opacity-60">
          <Card glow={s.patient === name}><Row left={<Face name={name} />} title={name} sub={name === 'Ashok Sen' ? 'Father, 64' : 'You, 31'} right={s.patient === name && <Pill>Selected</Pill>} /></Card>
        </button>
      ))}
      <Card><Row left={<Tile icon={Lock} />} title="History sharing" sub={s.share ? 'On. Only the doctor you book can see it.' : 'Off. The doctor sees only what you tell them.'} right={<Btn tone="soft" onClick={() => set((d) => { d.share = !d.share })}>{s.share ? 'Turn off' : 'Turn on'}</Btn>} /></Card>
    </Screen>
  )
}

function Today({ s, set, send, open }: P) {
  return (
    <Screen>
      <Stats items={[[s.ended ? 7 : 6, 'seen today'], [s.booked && !s.ended ? 1 : 0, 'waiting now'], ['8 min', 'average visit'], [`${s.slots.length}`, 'open times']]} />
      {s.booked ? (
        <Card glow={!s.ended} className="flex flex-col gap-3">
          <Row left={<Face name={s.patient} />} title={s.patient} sub={`${s.slot} · Fever since this morning`} right={<Pill tone={s.ended ? 'grey' : 'amber'}>{s.ended ? 'Seen' : 'Waiting'}</Pill>} />
          <div className="grid gap-2 @md:grid-cols-2">
            <Btn g="file" tone="soft" onClick={() => { set((d) => { d.fileOpen = true }); send('doctor', 'patient', 'Doctor opened the shared history'); open('doctor', 'file') }}><FileHeart className="size-4" />Open the history</Btn>
            <Btn disabled={!s.fileOpen} onClick={() => open('doctor', 'consult')}><Video className="size-4" />Go to the call</Btn>
          </div>
        </Card>
      ) : <Empty icon={CalendarClock}>No one is waiting. A new booking shows here at once.</Empty>}
      <Card>
        <Label>Earlier today</Label>
        {[['Neel Ghosh', 'Skin rash'], ['Farah Ali', 'Follow-up']].map(([name, why]) => <Row key={name} className="mt-3" left={<Face name={name} size={34} />} title={name} sub={why} right={<Pill tone="grey">Seen</Pill>} />)}
      </Card>
    </Screen>
  )
}

const beats = 'M0 30h26l6-9 7 9h12l5-24 9 42 6-18h18l7-8 8 8h26l5-24 9 42 6-18h22'
function File({ s, set, send, open }: P) {
  if (!s.fileOpen) return <Empty icon={FileHeart}>A patient’s history opens here after they agree to share it.</Empty>
  return (
    <Screen>
      <Card className="flex flex-col gap-3">
        <Row left={<Face name={s.patient} size={48} />} title={`${s.patient}, ${s.patient === 'Ashok Sen' ? 64 : 31}`} sub={s.share ? 'Shared with your consent for this visit' : 'The patient did not share a history'} right={<Pill><Lock className="size-3" />Consent</Pill>} />
        <p className="flex items-center gap-2 rounded-xl bg-[#fde9e7] px-3 py-2.5 text-sm font-semibold text-[#9c2415]"><AlertTriangle className="size-4.5 shrink-0" aria-hidden="true" />Allergy: penicillin</p>
      </Card>
      <Split>
        <Card>
          <Label>Last readings</Label>
          <svg viewBox="0 0 170 50" className="my-2 w-full" aria-hidden="true"><path d={beats} fill="none" stroke="#0b7a75" strokeWidth="2" strokeLinejoin="round" /></svg>
          <div className="grid grid-cols-3 gap-2 text-center">{[['128/82', 'pressure'], ['76', 'pulse'], ['98%', 'oxygen']].map(([v, l]) => <p key={l} className="text-lg font-semibold tabular-nums">{v}<span className="block text-xs font-normal text-[#5d6b6a]">{l}</span></p>)}</div>
        </Card>
        <Card>
          <Label>Earlier visits</Label>
          {[['Blood pressure check', 'October'], ['Eye test', 'June']].map(([a, b]) => <Row key={a} className="mt-3" left={<Tile icon={HeartPulse} />} title={a} sub={b} />)}
        </Card>
      </Split>
      <Btn g="call" disabled={s.calling} onClick={() => { set((d) => { d.calling = true }); send('doctor', 'patient', 'Doctor is calling'); open('doctor', 'consult') }}><Phone className="size-4" />{s.calling ? 'Call started' : 'Start the call'}</Btn>
    </Screen>
  )
}

function Consult(api: P) {
  const { s, set, open } = api
  if (!s.calling) return <Empty icon={Video}>Open the patient’s history, then start the call.</Empty>
  return (
    <Split>
      <Call {...api} who={s.patient} self="Dr. Ananya Rao" />
      <div className="flex flex-col gap-3">
        <Card>
          <Label>What the patient tells you</Label>
          <div className="mt-2 flex flex-wrap gap-1.5">{symptoms.map((x) => <Chip key={x} on={s.symptoms.includes(x)} onClick={() => set((d) => { d.symptoms = d.symptoms.includes(x) ? d.symptoms.filter((y) => y !== x) : [...d.symptoms, x] })}>{x}</Chip>)}</div>
        </Card>
        <Card className="flex flex-col gap-2.5">
          <Label>Visit notes</Label>
          <p className="min-h-16 text-sm leading-relaxed">{s.notes || <span className="text-[#5d6b6a]">The notes are drafted from what you mark. You check them before they are saved.</span>}</p>
          <Btn g="notes" tone={s.notes ? 'soft' : 'solid'} disabled={!s.joined} onClick={() => { set((d) => { d.notes = `${d.symptoms.join(', ') || 'General check'} since this morning. No breathing trouble. Rest, fluids, and review in 3 days.` }); if (s.notes) open('doctor', 'rx') }}><PenLine className="size-4" />{s.notes ? 'Continue to the prescription' : 'Draft the notes'}</Btn>
        </Card>
      </div>
    </Split>
  )
}

function Prescribe({ s, set, send }: P) {
  if (!s.notes) return <Empty icon={PillIcon}>Write the visit notes first. Then add medicines here.</Empty>
  return (
    <Screen>
      {s.blocked && <p role="alert" className="flex items-start gap-2 rounded-2xl bg-[#fde9e7] p-3.5 text-sm font-semibold text-[#9c2415]"><AlertTriangle className="size-5 shrink-0" aria-hidden="true" />Stopped. {s.patient} is allergic to penicillin, and amoxicillin belongs to that group.</p>}
      {medicines.map((m) => {
        const on = s.rx.includes(m.id)
        return (
          <Card key={m.id} glow={on}>
            <Row left={<Tile icon={PillIcon} tone={m.stop ? 'red' : 'teal'} />} title={m.name} sub={m.how} right={
              <Btn g={m.id} disabled={s.signed} tone={on ? 'solid' : 'soft'} label={`${on ? 'Remove' : 'Add'} ${m.name}`} onClick={() => set((d) => {
                if (m.stop) { d.blocked = true; return }
                d.rx = on ? d.rx.filter((x) => x !== m.id) : [...d.rx, m.id]
              })}>{on ? <><Check className="size-4" />Added</> : 'Add'}</Btn>
            } />
          </Card>
        )
      })}
      <Btn g="sign" disabled={!s.rx.length || s.signed} onClick={() => { set((d) => { d.signed = true; d.ended = true }); send('doctor', 'patient', 'Signed prescription') }}><PenLine className="size-4" />{s.signed ? 'Signed and shared' : 'Sign and share with the patient'}</Btn>
    </Screen>
  )
}

function Schedule({ s, set }: P) {
  return (
    <Screen>
      <Title sub="Patients see a change here at once.">Tonight’s times</Title>
      <div className="grid grid-cols-2 gap-2 @lg:grid-cols-3">
        {['20:45', '21:00', '21:30', '22:00', '22:15', '22:30'].map((time) => {
          const on = s.slots.includes(time)
          return <button key={time} type="button" aria-pressed={on} disabled={s.slot === time} onClick={() => set((d) => { d.slots = (on ? d.slots.filter((x) => x !== time) : [...d.slots, time]).sort() })} className={`min-h-14 rounded-2xl text-sm font-semibold tabular-nums ring-1 ring-inset ${on ? 'bg-[#0b7a75] text-white ring-transparent' : 'bg-white ring-black/10'}`}>{time}<span className="block text-xs font-normal">{s.slot === time ? 'Booked' : on ? 'Open' : 'Closed'}</span></button>
        })}
      </div>
    </Screen>
  )
}

export const demo: Demo<S> = {
  slug: 'video-consultation',
  roles: [
    {
      key: 'patient', name: 'Patient', who: 'Riya Sen', icon: UserRound, modes: ['mobile', 'web'],
      apps: [
        { key: 'find', name: 'Find a doctor', icon: House, Body: Find },
        { key: 'visit', name: 'Visit', icon: Video, Body: Visit, badge: (s) => (s.calling && !s.joined ? 1 : 0) },
        { key: 'records', name: 'Records', icon: FileText, Body: Records, badge: (s) => (s.signed && !s.sent ? 1 : 0) },
        { key: 'family', name: 'Family', icon: Users, Body: Family },
      ],
    },
    {
      key: 'doctor', name: 'Doctor', who: 'Dr. Ananya Rao', icon: Stethoscope, modes: ['web', 'mobile'],
      apps: [
        { key: 'today', name: 'Today', icon: Activity, Body: Today, badge: (s) => (s.booked && !s.ended ? 1 : 0) },
        { key: 'file', name: 'History', icon: FileHeart, Body: File },
        { key: 'consult', name: 'Consult', icon: Video, Body: Consult },
        { key: 'rx', name: 'Prescribe', icon: PillIcon, Body: Prescribe },
        { key: 'times', name: 'Times', icon: CalendarClock, Body: Schedule },
      ],
    },
  ],
  seed: () => ({ patient: 'Ashok Sen', lang: 'Any', doctor: '', slot: '', share: true, booked: false, fileOpen: false, calling: false, joined: false, muted: false, secs: 0, symptoms: ['Fever', 'Body ache'], notes: '', rx: [], blocked: false, signed: false, sent: false, follow: false, slots: ['20:45', '21:30', '22:15'], ended: false, brother: false, voice: false, planIn: 'English' }),
  live: (s) => s.joined && !s.ended,
  tick: (d) => { d.secs += 1 },
  steps: [
    { role: 'patient', app: 'find', at: 'doctor', say: 'It is late, and Riya’s father has a fever. Choose a doctor who is awake now.', done: (s) => Boolean(s.doctor) },
    { role: 'patient', app: 'find', at: 'slot', say: 'Pick an open time. It comes from the doctor’s own calendar.', done: (s) => Boolean(s.slot) },
    { role: 'patient', app: 'find', at: 'book', say: 'The full fee is shown first. Confirm the visit.', done: (s) => s.booked },
    { role: 'doctor', app: 'today', at: 'file', say: 'The doctor already has the booking. Open the shared history.', done: (s) => s.fileOpen },
    { role: 'doctor', app: 'file', at: 'call', say: 'You see the allergy before you say hello. Start the call.', done: (s) => s.calling },
    { role: 'patient', app: 'visit', at: 'join', say: 'Riya’s phone rings. Join the call.', done: (s) => s.joined },
    { role: 'patient', app: 'visit', at: 'invite', say: 'Her brother lives in another city. Add him to the same call.', done: (s) => s.brother || s.signed },
    { role: 'doctor', app: 'consult', at: 'notes', say: 'Mark what you hear, and the notes are drafted for you to check.', done: (s) => Boolean(s.notes) },
    { role: 'doctor', app: 'rx', at: 'amox', say: 'Select a medicine this patient is allergic to. The system checks it.', done: (s) => s.blocked || s.signed },
    { role: 'doctor', app: 'rx', at: 'para', say: 'It was stopped. Add a safe one instead.', done: (s) => s.rx.includes('para') || s.signed },
    { role: 'doctor', app: 'rx', at: 'sign', say: 'Sign it. Riya gets it in the same second.', done: (s) => s.signed },
    { role: 'patient', app: 'records', at: 'plan', say: 'See when to take each medicine, in the language her father reads.', done: (s) => s.planIn !== 'English' || s.sent },
    { role: 'patient', app: 'records', at: 'pharmacy', say: 'The prescription is here. Send it to a pharmacy without typing it again.', done: (s) => s.sent },
    { role: 'patient', app: 'records', at: 'follow', say: 'Book the follow-up with the same doctor.', done: (s) => s.follow },
  ],
  commands: [
    { say: 'Open the next patient', match: /next|open.*(patient|history)/i, run: ({ s, set, open }) => { if (!s.booked) return 'No one is waiting yet.'; set((d) => { d.fileOpen = true }); open('doctor', 'file'); return 'Opened Ashok Sen’s shared history.' } },
    { say: 'Close all times tonight', match: /close/i, run: ({ set, open }) => { set((d) => { d.slots = d.slots.filter((x) => x === d.slot) }); open('doctor', 'times'); return 'Tonight’s open times are closed.' } },
    { say: 'Open two more times', match: /more|add/i, run: ({ set, open }) => { set((d) => { d.slots = [...new Set([...d.slots, '22:00', '22:30'])].sort() }); open('doctor', 'times'); return 'Two more times are open.' } },
  ],
  finale: { title: 'From fever to follow-up, without leaving home.', text: 'One booking, one call and one signed prescription. Nobody typed the same thing twice, and an unsafe medicine was stopped.' },
}
