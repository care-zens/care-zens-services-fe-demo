'use client'

import { BadgeCheck, BellOff, Building2, CalendarCheck, Check, ClipboardCheck, Droplet, EyeOff, FlaskConical, HandHeart, Heart, Hospital, LifeBuoy, List, Phone, Refrigerator, Search, ShieldCheck, UserRound, Users } from 'lucide-react'
import type { Api, Demo } from '@/services/shared/types'
import { Btn, Card, Chip, Empty, Face, Label, Pill, Row, Screen, Split, Stats, Tile, Title, Track } from '@/services/shared/ui'

const groups = ['A+', 'A−', 'B+', 'B−', 'O+', 'O−', 'AB+', 'AB−']
type S = { group: string; asked: boolean; confirmed: boolean; reserved: boolean; donor: '' | 'yes' | 'no'; visit: boolean; tested: boolean; issued: boolean; thanked: boolean; check: boolean; standby: boolean; stock: Record<string, number> }
type P = Api<S>
const Note = () => <p className="rounded-2xl bg-[#fde9e7] p-3 text-[13px] font-medium text-[#8f2112]">This sample workflow requests no blood. If someone needs blood now, speak to the hospital first.</p>

function Find({ s, set, send }: P) {
  return (
    <Screen>
      <Note />
      <Label>Blood group</Label>
      <div className="grid grid-cols-4 gap-2">{groups.map((g) => <button key={g} type="button" data-g={g === 'O+' ? 'group' : undefined} aria-pressed={s.group === g} onClick={() => set((d) => { d.group = g })} className={`h-14 rounded-2xl text-lg font-semibold transition active:scale-95 ${s.group === g ? 'bg-gradient-to-br from-[#d8503d] to-[#8f1f10] text-white shadow-lg' : 'bg-white ring-1 ring-black/8 ring-inset'}`}>{g}</button>)}</div>
      {s.group && (
        <>
          <Label>Near Riverside Hospital</Label>
          <Split>
            <Card><Row left={<Tile icon={Building2} />} title="Riverside Blood Centre" sub="Licensed · 900 m" right={<Pill>{s.stock[s.group]} unit{s.stock[s.group] === 1 ? '' : 's'}</Pill>} /></Card>
            <Card><Row left={<Tile icon={EyeOff} tone="amber" />} title="4 willing donors nearby" sub="Names and numbers stay hidden" /></Card>
          </Split>
          <Btn g="ask" onClick={() => { set((d) => { d.asked = true }); send('family', 'hospital', `Request for 2 units of ${s.group}`) }}>Ask for 2 units of {s.group}</Btn>
        </>
      )}
    </Screen>
  )
}
const stageOf = (s: S) => (s.issued ? 5 : s.tested ? 4 : s.donor === 'yes' ? 3 : s.reserved ? 2 : s.confirmed ? 1 : 0)
const stages = ['Hospital confirms the need', 'Blood centre keeps 1 unit', 'A donor agrees', 'Donation is tested', 'Both units reach the hospital']
function Progress({ s, set, send }: P) {
  return (
    <Split>
      <Card glow><Track stages={stages} at={stageOf(s)} /></Card>
      <div className="flex flex-col gap-3">
        <Card><Row left={<span className="flex size-10 items-center justify-center rounded-xl bg-[#d8503d] font-semibold text-white">{s.group}</span>} title="2 units for Rohan Sen" sub="Operation tomorrow, Riverside Hospital" /></Card>
        {s.donor === 'yes' && <Card glow><Row left={<Face name="Aditi" />} title="Aditi agreed to help" sub="She chose to share her number: 98xxx xx210" right={<Phone className="size-5 text-[#0b6560]" aria-hidden="true" />} /></Card>}
        {s.issued && <Card why={3} glow><Row left={<Tile icon={BellOff} />} title="The request closed by itself" sub="The other donors were told. Nobody calls them next week." right={<Pill><Check className="size-3.5" />Closed</Pill>} /></Card>}
        {s.issued && <Btn g="thanks" disabled={s.thanked} onClick={() => { set((d) => { d.thanked = true }); send('family', 'donor', 'Thank you from Rohan’s family') }}><Heart className="size-4" />{s.thanked ? 'Your thanks was sent' : 'Thank the donor'}</Btn>}
      </div>
    </Split>
  )
}
const Contacts = ({ s }: P) => (
  <Screen>
    <Title sub="Licence numbers are shown for every centre.">Blood centres</Title>
    {[['Riverside Blood Centre', '900 m, open now'], ['City Blood Centre', '4.2 km, open now']].map(([a, b]) => <Card key={a}><Row left={<Tile icon={Building2} />} title={a} sub={b} right={<Pill><BadgeCheck className="size-3.5" />Licensed</Pill>} /></Card>)}
    <Card><Row left={<Tile icon={EyeOff} tone="amber" />} title="Donors" sub={s.donor === 'yes' ? 'Aditi shared her number with you' : 'You see a number only after a donor agrees'} /></Card>
  </Screen>
)

function Confirm({ s, set, send }: P) {
  if (!s.asked) return <Empty icon={ClipboardCheck}>Requests for your patients wait here until you confirm them.</Empty>
  return (
    <Split>
      <Card glow={!s.confirmed} className="flex flex-col gap-3">
        <Row left={<Face name="Rohan Sen" />} title="Rohan Sen, 27, ward 4" sub={`Family asks for 2 units of ${s.group}`} right={<Pill tone={s.confirmed ? 'teal' : 'amber'}>{s.confirmed ? 'Confirmed' : 'New'}</Pill>} />
        <Btn g="confirm" disabled={s.confirmed} onClick={() => { set((d) => { d.confirmed = true }); send('hospital', 'centre', 'Need confirmed by the hospital') }}><ShieldCheck className="size-4" />{s.confirmed ? 'The need is confirmed' : 'Confirm that the need is real'}</Btn>
      </Card>
      <Card className="flex flex-col gap-3"><Label>From the patient’s file</Label><Row left={<Tile icon={Droplet} tone="red" />} title={`Blood group ${s.group}`} sub="Tested in this hospital" /><Row left={<Tile icon={CalendarCheck} />} title="Operation tomorrow, 10 am" sub="Dr. Leela Nair" /></Card>
    </Split>
  )
}
const Ward = ({ s }: P) => <Screen><Stats items={[[s.issued ? 2 : s.reserved ? 1 : 0, 'units ready'], [2, 'units needed'], ['10 am', 'operation'], ['Ward 4', 'place']]} /><Card><Track stages={stages} at={stageOf(s)} /></Card></Screen>

function Stock({ s, set, send }: P) {
  return (
    <Screen>
      {s.confirmed && (
        <Card glow={!s.reserved} className="flex flex-col gap-3">
          <Row left={<Tile icon={Hospital} />} title="Riverside Hospital needs 2 units" sub={`${s.group}, confirmed by the hospital`} right={<Pill tone="amber">Tomorrow</Pill>} />
          <Btn g="reserve" disabled={s.reserved} onClick={() => { set((d) => { d.reserved = true; d.stock[d.group] = Math.max(0, d.stock[d.group] - 1) }); send('centre', 'donor', `${s.group} donor needed nearby`) }}>{s.reserved ? '1 unit kept, donors asked for 1' : 'Keep 1 unit and ask donors for 1'}</Btn>
        </Card>
      )}
      <div className="grid grid-cols-2 gap-2 @lg:grid-cols-4">
        {groups.map((g) => (
          <div key={g} className={`relative overflow-hidden rounded-2xl bg-white p-3 ring-1 ring-black/6 ${s.group === g ? 'ring-2 ring-[#d8503d]' : ''}`}>
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#d8503d]/45 to-[#d8503d]/15 transition-[height] duration-1000" style={{ height: `${Math.min(92, s.stock[g] * 9)}%` }} aria-hidden="true" />
            <p className="relative text-lg font-semibold">{g}</p><p className="relative text-[13px] text-[#3a4a49]">{s.stock[g]} unit{s.stock[g] === 1 ? '' : 's'}</p>
          </div>
        ))}
      </div>
    </Screen>
  )
}
function Lab({ s, set, send }: P) {
  if (!s.visit) return <Empty icon={FlaskConical}>Donations are tested here before anyone receives them.</Empty>
  return (
    <Screen>
    <Card why={2} glow={!s.standby} className="flex flex-col gap-3">
      <Row left={<Tile icon={LifeBuoy} tone="amber" />} title={s.standby ? 'A second donor is on standby' : 'What if a test is not clear?'} sub={s.issued && s.standby ? 'Not needed. The donor was told.' : s.standby ? 'Asked, willing, and only called if needed.' : 'Keep one more willing donor ready, so no hour is lost.'} right={s.standby && <Pill><Check className="size-3.5" />Ready</Pill>} />
      {!s.standby && <Btn g="standby" onClick={() => set((d) => { d.standby = true })}>Keep a donor on standby</Btn>}
    </Card>
    <Card glow className="flex flex-col gap-3">
      <Row left={<Tile icon={FlaskConical} />} title={`Donation from Aditi, ${s.group}`} sub="Every unit is tested. The result stays inside the centre." right={<Pill tone={s.tested ? 'teal' : 'amber'}>{s.tested ? 'Safe' : 'Testing'}</Pill>} />
      <Btn g="test" disabled={s.tested} onClick={() => { set((d) => { d.tested = true }); send('centre', 'hospital', 'Second unit is tested') }}><Check className="size-4" />{s.tested ? 'All tests are clear' : 'Record: all tests are clear'}</Btn>
      <Btn g="issue" disabled={!s.tested || s.issued} onClick={() => { set((d) => { d.issued = true }); send('centre', 'family', 'Both units reached the hospital') }}><Hospital className="size-4" />{s.issued ? 'Issued to the hospital' : 'Issue 2 units to the hospital'}</Btn>
    </Card>
    </Screen>
  )
}

function Ask({ s, set, send }: P) {
  if (!s.reserved) return <Empty icon={HandHeart}>You are asked only when a hospital has confirmed the need.</Empty>
  if (s.donor === 'no') return <Card className="flex flex-col gap-3"><Title sub="Nobody was told your name. Another donor will be asked.">That is completely fine</Title><Btn g="agree" tone="soft" onClick={() => { set((d) => { d.donor = 'yes' }); send('donor', 'family', 'A donor agreed') }}>I can help after all</Btn></Card>
  return (
    <Screen>
      <Card glow className="flex flex-col gap-3">
        <span className="flex size-16 items-center justify-center self-center rounded-full bg-gradient-to-br from-[#e0604d] to-[#8f1f10] text-xl font-semibold text-white">{s.group}</span>
        <Title sub="Operation tomorrow, 900 m from you.">A patient needs your blood group</Title>
        <p className="flex items-center gap-2 text-sm font-medium text-[#07605b]"><ShieldCheck className="size-4.5" aria-hidden="true" />Confirmed by Riverside Hospital</p>
        {s.donor !== 'yes' && (
          <>
            <div data-why={1} className="flex flex-col gap-2 rounded-2xl bg-[#fdf6ea] p-3.5">
              <Title sub="Only you see this. The centre checks again and decides.">Can you donate today?</Title>
              {['I weigh more than 45 kg', 'My last donation was over 4 months ago', 'I feel well today'].map((x) => <p key={x} className="flex items-center gap-2 text-sm"><Check className={`size-4 shrink-0 ${s.check ? 'text-[#0b6560]' : 'text-black/25'}`} strokeWidth={3} aria-hidden="true" />{x}</p>)}
              <Btn g="check" tone={s.check ? 'soft' : 'solid'} disabled={s.check} onClick={() => set((d) => { d.check = true })}>{s.check ? 'You can donate' : 'All three are true'}</Btn>
            </div>
            <p className="rounded-xl bg-[#eef6f5] p-3 text-sm">The family cannot see your name or number. They will, only if you agree.</p>
            <Btn g="agree" disabled={!s.check} onClick={() => { set((d) => { d.donor = 'yes' }); send('donor', 'family', 'A donor agreed') }}><HandHeart className="size-4" />I can help</Btn>
            <Btn tone="line" onClick={() => set((d) => { d.donor = 'no' })}>Not this time</Btn>
          </>
        )}
        {s.donor === 'yes' && <Btn g="visit" disabled={s.visit} onClick={() => { set((d) => { d.visit = true }); send('donor', 'centre', 'Donation done, ready to test') }}><CalendarCheck className="size-4" />{s.visit ? 'Donated at Riverside Blood Centre' : 'Go to Riverside Blood Centre, 5 pm'}</Btn>}
      </Card>
      {s.thanked && <Card glow><Row left={<Tile icon={Heart} tone="red" />} title="Thank you, Aditi" sub="From Rohan’s family" /></Card>}
    </Screen>
  )
}
const Donor = ({ s }: P) => <Screen><Stats items={[[s.visit ? 4 : 3, 'donations'], ['O+', 'your group'], [s.visit ? '4 months' : 'Now', 'can donate again'], [s.donor === 'yes' ? 1 : 0, 'families see you']]} /><Card><Row left={<Tile icon={EyeOff} />} title="You are hidden" sub="You can stop receiving requests at any time." /></Card></Screen>

export const demo: Demo<S> = {
  slug: 'blood',
  roles: [
    { key: 'family', name: 'Family', who: 'Sana Sen', icon: UserRound, modes: ['mobile', 'web'], apps: [
      { key: 'find', name: 'Find', icon: Search, Body: (p) => (p.s.asked ? <Progress {...p} /> : <Find {...p} />), badge: (s) => (s.issued && !s.thanked ? 1 : 0) },
      { key: 'list', name: 'Centres', icon: List, Body: Contacts },
    ] },
    { key: 'hospital', name: 'Hospital', who: 'Riverside Hospital', icon: Hospital, modes: ['web'], apps: [
      { key: 'confirm', name: 'Confirm', icon: ClipboardCheck, Body: Confirm, badge: (s) => (s.asked && !s.confirmed ? 1 : 0) },
      { key: 'ward', name: 'Patient', icon: Users, Body: Ward },
    ] },
    { key: 'centre', name: 'Blood centre', who: 'Riverside Blood', icon: Refrigerator, modes: ['web'], apps: [
      { key: 'stock', name: 'Stock', icon: Refrigerator, Body: Stock, badge: (s) => (s.confirmed && !s.reserved ? 1 : 0) },
      { key: 'lab', name: 'Testing', icon: FlaskConical, Body: Lab, badge: (s) => (s.visit && !s.issued ? 1 : 0) },
    ] },
    { key: 'donor', name: 'Donor', who: 'Aditi Bose', icon: HandHeart, modes: ['mobile'], apps: [
      { key: 'ask', name: 'Requests', icon: HandHeart, Body: Ask, badge: (s) => (s.reserved && !s.donor ? 1 : 0) },
      { key: 'me', name: 'About me', icon: Droplet, Body: Donor },
    ] },
  ],
  seed: () => ({ group: '', asked: false, confirmed: false, reserved: false, donor: '', visit: false, tested: false, issued: false, thanked: false, check: false, standby: false, stock: { 'A+': 7, 'A−': 2, 'B+': 9, 'B−': 1, 'O+': 1, 'O−': 2, 'AB+': 4, 'AB−': 1 } }),
  steps: [
    { role: 'family', app: 'find', at: 'group', say: 'Sana’s brother needs O+ blood before his operation. Choose the group.', done: (s) => Boolean(s.group) },
    { role: 'family', app: 'find', at: 'ask', say: 'Centres and donors are in one place. Send one request.', done: (s) => s.asked },
    { role: 'hospital', app: 'confirm', at: 'confirm', say: 'The hospital verifies the request before any donor is asked.', done: (s) => s.confirmed },
    { role: 'centre', app: 'stock', at: 'reserve', say: 'The blood centre keeps one unit and asks donors for the other.', done: (s) => s.reserved },
    { role: 'donor', app: 'ask', at: 'check', say: 'Three private questions first, so nobody travels for nothing.', done: (s) => s.check || s.donor !== '' },
    { role: 'donor', app: 'ask', at: 'agree', say: 'The donor is asked in private, and decides without being seen.', done: (s) => s.donor === 'yes' },
    { role: 'donor', app: 'ask', at: 'visit', say: 'Sana can call you now. Donate at the licensed centre.', done: (s) => s.visit },
    { role: 'centre', app: 'lab', at: 'standby', say: 'Plan for the unexpected. Keep one more willing donor ready.', done: (s) => s.standby || s.tested },
    { role: 'centre', app: 'lab', at: 'test', say: 'Nothing is given without a test. Record the result.', done: (s) => s.tested },
    { role: 'centre', app: 'lab', at: 'issue', say: 'Only the blood centre issues blood. Send both units to the hospital.', done: (s) => s.issued },
    { role: 'family', app: 'find', at: 'thanks', say: 'Both units arrived in time. Send a thank-you note.', done: (s) => s.thanked },
  ],
  commands: [
    { say: 'Show O+ stock', match: /stock|o\+/i, run: ({ s, open }) => { open('centre', 'stock'); return `There ${s.stock['O+'] === 1 ? 'is 1 unit' : `are ${s.stock['O+']} units`} of O+.` } },
    { say: 'Show donations in testing', match: /test/i, run: ({ open }) => { open('centre', 'lab'); return 'Here are the donations in testing.' } },
    { say: 'Show the patient’s request', match: /patient|request/i, run: ({ open }) => { open('hospital', 'confirm'); return 'Here is the request from the family.' } },
  ],
  finale: { title: 'Two units, in time, and no calls to strangers.', text: 'The hospital confirmed the need, the donor stayed private until she agreed, and the licensed centre tested every unit.' },
}
