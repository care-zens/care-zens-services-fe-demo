'use client'

import { Accessibility, Ambulance, ArrowUpFromLine, BedDouble, Building2, Check, ClipboardCheck, FileCheck, Hospital, IdCard, IndianRupee, MapPin, Navigation, PersonStanding, Phone, Radio, Share2, ShieldCheck, Siren, Truck, UserRound, Users, Wind } from 'lucide-react'
import type { Api, Demo } from '@/services/shared/types'
import { Btn, Card, Chip, Empty, Face, Label, Pill, Row, Screen, Split, Stats, Tile, Title, TownMap, Track, rupees } from '@/services/shared/ui'

const vehicles = [
  { id: 'basic', name: 'Basic', what: 'Stretcher and attendant', fare: 1200, icon: BedDouble },
  { id: 'oxygen', name: 'With oxygen', what: 'Stretcher, oxygen and attendant', fare: 1650, icon: Wind },
  { id: 'chair', name: 'Wheelchair', what: 'Ramp and seat belt for a chair', fare: 900, icon: Accessibility },
]
const units = [
  { id: 'A1', name: 'Unit 1', driver: 'Suresh Pal', far: '2.0 km', kind: 'With oxygen', free: true },
  { id: 'A2', name: 'Unit 2', driver: 'Deepa Lal', far: '5.1 km', kind: 'Basic', free: true },
  { id: 'A3', name: 'Unit 3', driver: 'Harun Mia', far: 'On a trip', kind: 'With oxygen', free: false },
]
type S = { trip: 'Hospital admission' | 'Going home' | 'Between hospitals'; vehicle: string; asked: boolean; unit: string; checks: string[]; started: boolean; onboard: boolean; road: number; bed: boolean; alerted: boolean; shared: string[]; arrived: boolean; rate: number; stairs: boolean; papers: boolean }
type P = Api<S>
const fare = (s: S) => vehicles.find((v) => v.id === s.vehicle)?.fare ?? 0
/** The estimate, line by line. The lines always add up to the fare. */
const lines = (s: S): [string, number][] => {
  const oxygen = s.vehicle === 'oxygen' ? 450 : 0
  return [['Vehicle and attendant', fare(s) - oxygen - 300], ['6.4 km', 300], ...(oxygen ? [['Oxygen', oxygen] as [string, number]] : [])]
}
const eta = (s: S) => Math.max(1, Math.round((1 - s.road) * 14))
const stageOf = (s: S) => (s.arrived ? 4 : s.onboard ? 3 : s.started ? 2 : s.unit ? 1 : 0)
const stages = ['Finding an operator', 'Vehicle and driver ready', 'Coming to you', 'On the way to hospital', 'Handed over']
const Urgent = () => <p className="flex items-start gap-2 rounded-2xl bg-[#fde9e7] p-3 text-[13px] font-medium text-[#8f2112]"><Siren className="size-4.5 shrink-0" aria-hidden="true" />This sample workflow sends no ambulance. In an emergency, call your local emergency number.</p>

function Book({ s, set, send, open }: P) {
  if (s.asked)
    return (
      <Screen>
        <Card glow><Track stages={stages} at={stageOf(s)} /></Card>
        {s.unit && <Card><Row left={<Face name="Suresh Pal" />} title="Suresh Pal, Unit 1" sub={`City Care Ambulance · estimate ${rupees(fare(s))}`} right={<Pill><ShieldCheck className="size-3.5" />Verified</Pill>} /></Card>}
        <Btn tone="soft" disabled={!s.unit} onClick={() => open('family', 'track')}><Navigation className="size-4" />Follow the trip</Btn>
      </Screen>
    )
  return (
    <Screen>
      <Urgent />
      <div className="flex flex-wrap gap-1.5">{(['Hospital admission', 'Going home', 'Between hospitals'] as const).map((t) => <Chip key={t} on={s.trip === t} onClick={() => set((d) => { d.trip = t })}>{t}</Chip>)}</div>
      <Card className="flex flex-col gap-3"><Row left={<Tile icon={MapPin} />} title="12 Lake View, third floor" sub="Pickup" /><Row left={<Tile icon={Hospital} tone="amber" />} title="Riverside Hospital" sub="Planned admission, 3 pm" /></Card>
      <Label>What support is needed?</Label>
      {vehicles.map((v) => <button key={v.id} type="button" data-g={v.id === 'oxygen' ? 'vehicle' : undefined} aria-pressed={s.vehicle === v.id} onClick={() => set((d) => { d.vehicle = v.id })} className="rounded-2xl text-left"><Card glow={s.vehicle === v.id}><Row left={<Tile icon={v.icon} />} title={v.name} sub={v.what} right={<span className="text-sm font-semibold">{rupees(v.fare)}</span>} /></Card></button>)}
      {s.vehicle && (
        <>
          <Card why={1} glow={s.stairs} className="flex flex-col gap-3">
            <Row left={<Tile icon={ArrowUpFromLine} tone="amber" />} title={s.stairs ? 'Two helpers will carry him down' : 'Third floor, no lift'} sub={s.stairs ? 'They bring a stair chair to your door.' : 'Can he manage the stairs?'} right={s.stairs && <Pill><Check className="size-3.5" />Added</Pill>} />
            {!s.stairs && <Btn g="stairs" tone="soft" onClick={() => set((d) => { d.stairs = true })}>No, send help for the stairs</Btn>}
          </Card>
          <Card why={3} className="flex flex-col gap-2">
            <Title sub="Anything extra is asked first, never added.">What the estimate includes</Title>
            {lines(s).map(([name, price]) => <p key={name} className="flex justify-between text-sm"><span>{name}</span><span className="font-semibold tabular-nums">{rupees(price)}</span></p>)}
            <p className="flex justify-between text-sm"><span>Help on the stairs</span><span className="font-semibold">{s.stairs ? 'Included' : 'Not needed'}</span></p>
            <p className="flex justify-between border-t border-black/8 pt-2 font-semibold"><span>Estimate</span><span className="tabular-nums">{rupees(fare(s))}</span></p>
          </Card>
        </>
      )}
      <Btn g="ask" disabled={!s.vehicle} onClick={() => { set((d) => { d.asked = true }); send('family', 'operator', 'New trip request') }}>{s.vehicle ? `Request. Estimate ${rupees(fare(s))}` : 'Choose the support first'}</Btn>
    </Screen>
  )
}
function Follow({ s, set, send }: P) {
  if (!s.unit) return <Empty icon={Navigation}>The live trip opens here when an operator accepts.</Empty>
  return (
    <Split>
      <TownMap at={s.road} vehicle="ambulance" from="Home" to="Hospital" tall />
      <div className="flex flex-col gap-3">
        <Card><Row left={<Tile icon={Ambulance} tone="amber" />} title={s.arrived ? 'Safely at Riverside Hospital' : s.onboard ? `${eta(s)} minutes to the hospital` : s.started ? 'Coming to your door' : 'Unit 1 is getting ready'} sub="Suresh Pal is driving" right={<span className="flex size-10 items-center justify-center rounded-full bg-[#e0f1ef] text-[#0b6560]"><Phone className="size-4.5" aria-hidden="true" /></span>} /></Card>
        {s.alerted && <Card glow><Row left={<Tile icon={Hospital} />} title="The hospital is ready" sub="Bed 12 is kept. A nurse waits at the entrance." /></Card>}
        {s.alerted && (
          <Card why={2} glow={s.papers} className="flex flex-col gap-3">
            <Row left={<Tile icon={FileCheck} tone="amber" />} title={s.papers ? 'The papers are already there' : 'Send the admission papers ahead'} sub={s.papers ? 'You can stay with him at the entrance.' : 'Doctor’s letter, insurance card, medicine list'} right={s.papers && <Pill><Check className="size-3.5" />3 sent</Pill>} />
            {!s.papers && <Btn g="papers" onClick={() => { set((d) => { d.papers = true }); send('family', 'hospital', 'Admission papers, 3 sent') }}>Send 3 sample papers</Btn>}
          </Card>
        )}
        <Btn g="share" tone={s.shared.length ? 'soft' : 'solid'} disabled={s.shared.length > 0} onClick={() => { set((d) => { d.shared = ['Meera', 'Arjun', 'Riya'] }); send('family', 'driver', 'Family follows the trip') }}><Share2 className="size-4" />{s.shared.length ? `${s.shared.join(', ')} can follow` : 'Share the trip with the family'}</Btn>
      </div>
    </Split>
  )
}
const Trips = ({ s, set, send }: P) => (
  <Screen>
    {s.arrived && (
      <Card glow className="flex flex-col gap-3">
        <Row left={<Tile icon={Check} />} title="Home to Riverside Hospital" sub={`Final fare ${rupees(fare(s))}, same as the estimate`} />
        <Btn g="rate" disabled={s.rate > 0} onClick={() => { set((d) => { d.rate = 5 }); send('family', 'operator', 'The family thanked the crew') }}>{s.rate ? 'Thank you was sent' : 'Thank the crew'}</Btn>
      </Card>
    )}
    <Card><Row left={<Tile icon={PersonStanding} />} title="Prakash Sen, 79" sub="Cannot sit for long. Uses oxygen at night." /></Card>
    <Card><Row left={<Tile icon={Users} />} title="People who can follow trips" sub="You choose, each time." /></Card>
  </Screen>
)

function Dispatch({ s, set, send, open }: P) {
  if (!s.asked) return <Screen><Stats items={[[11, 'trips today'], [2, 'units free'], ['9 min', 'to pickup'], ['100%', 'estimates kept']]} /><Empty icon={Radio}>The next request will ring here.</Empty></Screen>
  return (
    <Split>
      <Card glow={!s.unit} className="flex flex-col gap-3">
        <Row left={<Face name="Prakash Sen" />} title="Prakash Sen, 79" sub={`${s.trip} · ${vehicles.find((v) => v.id === s.vehicle)?.name}`} right={<Pill tone={s.unit ? 'teal' : 'amber'}>{s.unit ? 'Assigned' : 'New'}</Pill>} />
        <Row left={<Tile icon={MapPin} />} title="12 Lake View to Riverside Hospital" sub={`6.4 km, third floor, no lift${s.stairs ? '. Two helpers and a stair chair' : ''}`} />
        <p className="flex justify-between border-t border-black/8 pt-3 text-sm"><span>Estimate the family saw</span><b>{rupees(fare(s))}</b></p>
      </Card>
      <div className="flex flex-col gap-2">
        <Label>Choose a unit</Label>
        {units.map((u) => <Card key={u.id} glow={s.unit === u.id}><Row left={<Tile icon={Truck} tone={u.free ? 'teal' : 'grey'} />} title={`${u.name}, ${u.driver}`} sub={`${u.kind} · ${u.far}`} right={s.unit === u.id ? <Pill>Sent</Pill> : <Btn g={u.id === 'A1' ? 'assign' : undefined} tone={u.id === 'A1' ? 'solid' : 'soft'} disabled={!u.free || Boolean(s.unit) || (u.id === 'A2' && s.vehicle === 'oxygen')} label={`Assign ${u.name}`} onClick={() => { set((d) => { d.unit = 'A1' }); send('operator', 'driver', 'New trip for Unit 1'); open('operator', 'map') }}>Assign</Btn>} /></Card>)}
      </div>
    </Split>
  )
}
const LiveMap = ({ s }: P) => (s.unit ? <Screen><TownMap at={s.road} vehicle="ambulance" from="Pickup" to="Hospital" tall /><Card><Track stages={stages} at={stageOf(s)} /></Card></Screen> : <Empty icon={Navigation}>Assigned units move on this map.</Empty>)
const Fleet = ({ s }: P) => <Screen>{units.map((u) => <Card key={u.id}><Row left={<Tile icon={Ambulance} tone={u.free && s.unit !== u.id ? 'teal' : 'amber'} />} title={u.name} sub={`${u.driver} · ${u.kind}`} right={<Pill tone={u.free && s.unit !== u.id ? 'teal' : 'amber'}>{u.free && (s.unit !== u.id || s.arrived) ? 'Free' : 'On a trip'}</Pill>} /></Card>)}<Card><Row left={<Tile icon={IdCard} />} title="Papers checked" sub="Licence, permit and insurance are valid for all units" right={<Pill>Valid</Pill>} /></Card></Screen>
const Fares = ({ s }: P) => <Screen><Title sub="The family sees the same numbers before they ask.">Fare table</Title>{vehicles.map((v) => <Card key={v.id} glow={s.vehicle === v.id}><Row left={<Tile icon={IndianRupee} />} title={v.name} sub={v.what} right={<b className="tabular-nums">{rupees(v.fare)}</b>} /></Card>)}</Screen>

const kit = [['oxygen', 'Oxygen cylinder is full'], ['stretcher', 'Stretcher is locked']] as const
function Drive({ s, set, send }: P) {
  if (!s.unit) return <Empty icon={Ambulance}>Your next trip will appear here.</Empty>
  if (s.arrived) return <Card glow><Row left={<Tile icon={Check} />} title="Trip complete" sub="Handed over to the hospital team." /></Card>
  return (
    <Screen>
      <TownMap at={s.road} vehicle="ambulance" from="Pickup" to="Hospital" />
      {!s.started ? (
        <Card glow className="flex flex-col gap-2">
          <Title>Check before you go</Title>
          {kit.map(([id, text]) => <Btn key={id} g={id} tone={s.checks.includes(id) ? 'soft' : 'line'} onClick={() => set((d) => { if (!d.checks.includes(id)) d.checks.push(id) })}>{s.checks.includes(id) && <Check className="size-4" />}{text}</Btn>)}
          <Btn g="start" disabled={s.checks.length < 2} onClick={() => { set((d) => { d.started = true }); send('driver', 'family', 'The ambulance is coming') }}>Start the trip</Btn>
        </Card>
      ) : !s.onboard ? (
        <Card glow className="flex flex-col gap-3"><Row left={<Face name="Prakash Sen" />} title="Prakash Sen, third floor" sub={s.stairs ? 'Two helpers bring him down in the stair chair' : 'The family is waiting at the gate'} /><Btn g="board" onClick={() => { set((d) => { d.onboard = true; d.alerted = d.alerted || false }); send('driver', 'hospital', 'Patient on board') }}>Patient is on board</Btn></Card>
      ) : (
        <Card glow className="flex flex-col gap-3"><Row left={<Tile icon={Hospital} />} title={s.bed ? 'Go to entrance B, bed 12' : 'Riverside Hospital'} sub={s.road >= 1 ? 'You have arrived' : `About ${eta(s)} minutes`} /><Btn g="arrive" disabled={!s.bed} onClick={() => { set((d) => { d.arrived = true; d.road = 1 }); send('driver', 'family', 'Safely at the hospital') }}>Handed over to the team</Btn></Card>
      )}
    </Screen>
  )
}
const Crew = ({ s }: P) => <Screen><Stats items={[[s.arrived ? 5 : 4, 'trips today'], ['31 km', 'driven'], ['0', 'late pickups'], ['4.5 h', 'on duty']]} /><Card><Row left={<Tile icon={ClipboardCheck} />} title="Vehicle check" sub={`${s.checks.length} of 2 done for this trip`} /></Card></Screen>

function Arrivals({ s, set, send }: P) {
  if (!s.onboard) return <Empty icon={Hospital}>Patients on the way appear here before they arrive.</Empty>
  return (
    <Split>
      <Card glow className="flex flex-col gap-3">
        <Row left={<Face name="Prakash Sen" />} title="Prakash Sen, 79" sub="Planned admission · uses oxygen" right={<Pill tone="amber">{s.arrived ? 'Here' : `${eta(s)} min`}</Pill>} />
        <Btn g="bed" disabled={s.bed} onClick={() => { set((d) => { d.bed = true; d.alerted = true }); send('hospital', 'family', 'Bed 12 is ready') }}><BedDouble className="size-4" />{s.bed ? 'Bed 12 is kept' : 'Keep bed 12 with oxygen'}</Btn>
        {s.papers && <Row left={<Tile icon={FileCheck} />} title="Admission papers received" sub="Doctor’s letter, insurance card, medicine list" />}
      </Card>
      <TownMap at={s.road} vehicle="ambulance" from="Pickup" to="Hospital" />
    </Split>
  )
}
const Beds = ({ s }: P) => <div className="grid grid-cols-3 gap-2 @lg:grid-cols-5">{Array.from({ length: 15 }, (_, i) => i + 1).map((n) => { const mine = n === 12; const full = !mine && n % 3 !== 0; return <div key={n} className={`rounded-xl p-3 text-center text-sm font-semibold ring-1 ring-black/6 ${mine && s.bed ? 'bg-[#f2a541] text-[#2b1a02]' : full ? 'bg-[#dfe6e6] text-[#4a5554]' : 'bg-white text-[#07605b]'}`}>Bed {n}<span className="block text-xs font-normal">{mine && s.bed ? 'P. Sen' : full ? 'In use' : 'Free'}</span></div> })}</div>

export const demo: Demo<S> = {
  slug: 'ambulance-booking',
  roles: [
    { key: 'family', name: 'Family', who: 'Kabir Sen', icon: UserRound, modes: ['mobile', 'web'], apps: [
      { key: 'book', name: 'Book', icon: Ambulance, Body: Book },
      { key: 'track', name: 'Live trip', icon: Navigation, Body: Follow, badge: (s) => (s.alerted && !s.shared.length ? 1 : 0) },
      { key: 'trips', name: 'Trips', icon: ClipboardCheck, Body: Trips, badge: (s) => (s.arrived && !s.rate ? 1 : 0) },
    ] },
    { key: 'operator', name: 'Operator', who: 'City Care Ambulance', icon: Radio, modes: ['web'], apps: [
      { key: 'dispatch', name: 'Dispatch', icon: Radio, Body: Dispatch, badge: (s) => (s.asked && !s.unit ? 1 : 0) },
      { key: 'map', name: 'Live map', icon: Navigation, Body: LiveMap },
      { key: 'fleet', name: 'Vehicles', icon: Ambulance, Body: Fleet },
      { key: 'fares', name: 'Fares', icon: IndianRupee, Body: Fares },
    ] },
    { key: 'driver', name: 'Driver', who: 'Suresh Pal', icon: Truck, modes: ['mobile'], apps: [
      { key: 'trip', name: 'Trip', icon: Navigation, Body: Drive, badge: (s) => (s.unit && !s.started ? 1 : 0) },
      { key: 'crew', name: 'My shift', icon: ClipboardCheck, Body: Crew },
    ] },
    { key: 'hospital', name: 'Hospital', who: 'Riverside Hospital', icon: Building2, modes: ['web'], apps: [
      { key: 'arrivals', name: 'Arrivals', icon: Hospital, Body: Arrivals, badge: (s) => (s.onboard && !s.bed ? 1 : 0) },
      { key: 'beds', name: 'Beds', icon: BedDouble, Body: Beds },
    ] },
  ],
  seed: () => ({ trip: 'Hospital admission', vehicle: '', asked: false, unit: '', checks: [], started: false, onboard: false, road: 0, bed: false, alerted: false, shared: [], arrived: false, rate: 0, stairs: false, papers: false }),
  live: (s) => s.onboard && !s.arrived && s.road < 1,
  tick: (d) => { d.road = Math.min(1, d.road + 0.05) },
  steps: [
    { role: 'family', app: 'book', at: 'vehicle', say: 'Grandfather has a planned admission and cannot sit in a car. Choose the support he needs.', done: (s) => Boolean(s.vehicle) },
    { role: 'family', app: 'book', at: 'stairs', say: 'He lives on the third floor and there is no lift. Ask for help on the stairs.', done: (s) => s.stairs || s.asked },
    { role: 'family', app: 'book', at: 'ask', say: 'You see the estimate first. Then send the request.', done: (s) => s.asked },
    { role: 'operator', app: 'dispatch', at: 'assign', say: 'The operator receives the request. Assign the nearest unit with oxygen.', done: (s) => Boolean(s.unit) },
    { role: 'driver', app: 'trip', at: 'oxygen', say: 'The driver is assigned. Check the oxygen before departure.', done: (s) => s.checks.includes('oxygen') || s.started },
    { role: 'driver', app: 'trip', at: 'stretcher', say: 'Check the stretcher.', done: (s) => s.checks.includes('stretcher') || s.started },
    { role: 'driver', app: 'trip', at: 'start', say: 'Everything is ready. Start the trip.', done: (s) => s.started },
    { role: 'driver', app: 'trip', at: 'board', say: 'Grandfather is on board. One tap alerts the hospital.', done: (s) => s.onboard },
    { role: 'hospital', app: 'arrivals', at: 'bed', say: 'The hospital is informed before he arrives. Keep a bed with oxygen.', done: (s) => s.bed },
    { role: 'family', app: 'track', at: 'papers', say: 'Send the admission papers ahead, so nobody stands in line with him.', done: (s) => s.papers || s.arrived },
    { role: 'family', app: 'track', at: 'share', say: 'Share the live trip with the rest of the family.', done: (s) => s.shared.length > 0 },
    { role: 'driver', app: 'trip', at: 'arrive', say: 'You are at the entrance. Hand over to the hospital team.', done: (s) => s.arrived },
    { role: 'family', app: 'trips', at: 'rate', say: 'The final fare is the same as the estimate. Rate the service.', done: (s) => s.rate > 0 },
  ],
  commands: [
    { say: 'Show free units', match: /free|unit|vehicle/i, run: ({ open }) => { open('operator', 'fleet'); return 'Two units are free.' } },
    { say: 'Show the live map', match: /map/i, run: ({ open }) => { open('operator', 'map'); return 'Here is the live map.' } },
    { say: 'Show the fare table', match: /fare|price/i, run: ({ open }) => { open('operator', 'fares'); return 'These are the fares that families see.' } },
  ],
  finale: { title: 'The bed was ready before he arrived.', text: 'The family, the operator, the driver and the hospital followed one trip. Nobody had to make four phone calls.' },
}
