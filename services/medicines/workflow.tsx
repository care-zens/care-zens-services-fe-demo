'use client'

import { AlarmClockCheck, BellRing, Bike, Boxes, Check, ClipboardCheck, FileHeart, House, KeyRound, MapPin, Navigation, Package, PackageCheck, Pill as PillIcon, Receipt, ScanSearch, Search, ShieldCheck, ShoppingBag, Store, UserRound } from 'lucide-react'
import type { Api, Demo } from '@/services/shared/types'
import { Btn, Card, Chip, Code, Empty, Face, Label, Pill, Row, Screen, Split, Stats, Tile, Title, TownMap, Track, rupees } from '@/services/shared/ui'

const items = [
  { id: 'para', name: 'Paracetamol 500 mg', qty: '10 tablets', price: 22, until: 'Aug 2028' },
  { id: 'ors', name: 'Oral rehydration salts', qty: '4 sachets', price: 84, until: 'May 2028' },
  { id: 'vitc', name: 'Vitamin C 500 mg', qty: '15 tablets', price: 60, until: 'Nov 2028', out: true },
]
const shops = [
  { id: 'lake', name: 'Lakeside Pharmacy', far: '600 m', note: 'Delivers until 11 pm' },
  { id: 'park', name: 'Park Road Chemist', far: '1.2 km', note: 'Collection only' },
]
const FEE = 25

type S = {
  rx: boolean; shop: string; sent: boolean; checked: string[]; swap: '' | 'asked' | 'yes' | 'no'; quoted: boolean; way: 'Delivery' | 'Collect'; approved: boolean; packed: boolean
  picked: boolean; road: number; arrived: boolean; digits: string; done: boolean; refill: boolean; home: boolean; skip: string[]; dose: boolean; stock: Record<string, number>
}
type P = Api<S>
const CODE = '4827'
/** What the family really buys. */
const bought = (s: S) => items.filter((i) => (!i.out || s.swap === 'yes') && !s.skip.includes(i.id))
const total = (s: S) => bought(s).reduce((sum, i) => sum + i.price, 0) + (s.way === 'Delivery' ? FEE : 0)

function Order({ s, set, send }: P) {
  return (
    <Screen>
      <Card glow={s.rx} className="flex flex-col gap-3">
        <Row left={<Tile icon={FileHeart} />} title="Prescription from your video visit" sub="Dr. Ananya Rao, today · for Ashok Sen" right={s.rx && <Pill><Check className="size-3.5" />Chosen</Pill>} />
        {!s.rx && <Btn g="rx" onClick={() => set((d) => { d.rx = true })}>Use this prescription</Btn>}
      </Card>
      {s.rx && (
        <>
          <Label>Licensed pharmacies near you</Label>
          <Split>
            {shops.map((x) => (
              <Card key={x.id} glow={s.shop === x.id}>
                <Row left={<Tile icon={Store} tone="amber" />} title={x.name} sub={`${x.far} · ${x.note}`} />
                <Btn g={x.id === 'lake' ? 'shop' : undefined} tone={s.shop === x.id ? 'solid' : 'soft'} className="mt-3 w-full" onClick={() => set((d) => { d.shop = x.id; d.way = x.id === 'park' ? 'Collect' : 'Delivery' })}>{s.shop === x.id ? <><Check className="size-4" />Chosen</> : 'Choose'}</Btn>
              </Card>
            ))}
          </Split>
        </>
      )}
      {s.shop && <Btn g="send" onClick={() => { set((d) => { d.sent = true }); send('patient', 'pharmacist', 'New prescription') }}>Send for checking. You pay nothing yet</Btn>}
    </Screen>
  )
}

function Status({ s, set, send, open }: P) {
  const stage = s.done ? 5 : s.picked ? 4 : s.packed ? 3 : s.approved ? 2 : s.quoted ? 1 : 0
  return (
    <Split>
      <Card><Track stages={['Pharmacist checks every item', 'You approve the price', 'Order is packed', s.way === 'Delivery' ? 'On the way' : 'Ready to collect', 'Handed over with a code']} at={stage} /></Card>
      <div className="flex flex-col gap-3">
        {s.swap === 'asked' && (
          <Card glow className="flex flex-col gap-3">
            <Title sub="Vitamin C 500 mg is out of stock. The pharmacist offers another brand of the same medicine, at the same price.">The pharmacist asks you first</Title>
            <div className="grid grid-cols-2 gap-2">
              <Btn g="swap" onClick={() => { set((d) => { d.swap = 'yes' }); send('patient', 'pharmacist', 'Other brand is fine') }}>That is fine</Btn>
              <Btn tone="line" onClick={() => { set((d) => { d.swap = 'no' }); send('patient', 'pharmacist', 'Leave it out') }}>Leave it out</Btn>
            </div>
          </Card>
        )}
        {s.quoted && (
          <Card why={2} glow={!s.approved} className="flex flex-col gap-2.5">
            <Title>{s.approved ? 'Approved' : 'Your price, before you pay'}</Title>
            {items.filter((i) => !i.out || s.swap === 'yes').map((i) => {
              const skip = s.skip.includes(i.id)
              if (skip && s.approved) return null
              return (
                <div key={i.id} className="flex items-center justify-between gap-2 text-sm">
                  <p className={`min-w-0 ${skip ? 'text-[#5d6b6a] line-through' : ''}`}>{i.name}<span className="block text-xs text-[#5d6b6a]">Use before {i.until}</span></p>
                  <span className="ml-auto font-semibold tabular-nums">{skip ? rupees(0) : rupees(i.price)}</span>
                  {!s.approved && <button type="button" aria-pressed={skip} aria-label={`I have ${i.name} at home`} disabled={!skip && bought(s).length === 1} onClick={() => set((d) => { d.skip = skip ? d.skip.filter((x) => x !== i.id) : [...d.skip, i.id] })} className={`min-h-9 shrink-0 rounded-full px-2.5 text-xs font-semibold disabled:opacity-45 ${skip ? 'bg-[#0b7a75] text-white' : 'bg-[#e4f2f1] text-[#08605c]'}`}>Have it</button>}
                </div>
              )
            })}
            {s.shop === 'lake' && !s.approved && <div className="flex gap-1.5">{(['Delivery', 'Collect'] as const).map((w) => <Chip key={w} on={s.way === w} onClick={() => set((d) => { d.way = w })}>{w}</Chip>)}</div>}
            {s.way === 'Delivery' && <p className="flex justify-between text-sm"><span>Delivery</span><span className="font-semibold">{rupees(FEE)}</span></p>}
            <p className="flex justify-between border-t border-black/8 pt-2.5 text-lg font-semibold"><span>Total</span><span className="tabular-nums">{rupees(total(s))}</span></p>
            {!s.approved && <Btn g="approve" onClick={() => { set((d) => { d.approved = true }); send('patient', 'pharmacist', 'Price approved') }}>Approve {rupees(total(s))}</Btn>}
          </Card>
        )}
        {s.approved && !s.done && <Btn tone="soft" onClick={() => open('patient', 'track')}><Navigation className="size-4" />Follow the order</Btn>}
        {!s.quoted && s.swap !== 'asked' && <Card><Row left={<Face name="Imran Qureshi" />} title="Imran Qureshi is checking" sub="Registered pharmacist, Lakeside Pharmacy" /></Card>}
      </div>
    </Split>
  )
}

function Follow({ s, set, send }: P) {
  if (!s.approved) return <Empty icon={Navigation}>After you approve the price, follow your order here.</Empty>
  if (s.done)
    return (
      <Screen>
        <Card glow><Row left={<Tile icon={PackageCheck} />} title="Handed over" sub="The code matched. The medicines are with your family." /></Card>
        <Card className="flex flex-col gap-3"><Row left={<Tile icon={BellRing} tone="amber" />} title="Refill reminder" sub="For Mr Sen’s regular blood pressure medicine." /><Btn g="refill" disabled={s.refill} onClick={() => { set((d) => { d.refill = true }); send('patient', 'pharmacist', 'Refill reminder set') }}>{s.refill ? 'You will be reminded 5 days before' : 'Remind me before it runs out'}</Btn></Card>
      </Screen>
    )
  return (
    <Split>
      <TownMap at={s.road} from="Pharmacy" to="Home" tall />
      <div className="flex flex-col gap-3">
        <Card><Row left={<Face name="Joy Mondal" />} title={s.arrived ? 'Joy is at your door' : s.picked ? 'Joy is on the way' : s.packed ? 'Waiting for pickup' : 'Being packed'} sub={s.picked && !s.arrived ? `About ${Math.max(1, Math.round((1 - s.road) * 9))} minutes` : 'Lakeside Pharmacy'} /></Card>
        {s.packed && <Code value={CODE} label="Tell this code at the door" />}
      </div>
    </Split>
  )
}

const Cabinet = ({ s, set }: P) => (
  <Screen>
    <Title sub="What each person takes, in one place.">Medicines at home</Title>
    <Card><Row left={<Tile icon={PillIcon} />} title="Amlodipine 5 mg" sub="Ashok Sen, every morning" right={<Pill tone="amber">9 left</Pill>} /></Card>
    {s.done && (
      <Card why={3} glow className="flex flex-col gap-3">
        <Row left={<Tile icon={AlarmClockCheck} tone="amber" />} title={s.dose ? 'Tonight’s dose is taken' : 'Tonight, after food'} sub={s.dose ? 'Arjun can see it too. He does not need to call.' : `${bought(s)[0].name} for Mr Sen`} right={s.dose && <Pill><Check className="size-3.5" />21:40</Pill>} />
        {!s.dose && <Btn g="dose" onClick={() => set((d) => { d.dose = true })}>He has taken it</Btn>}
      </Card>
    )}
    {s.done && bought(s).map((i) => <Card key={i.id}><Row left={<Tile icon={PillIcon} />} title={i.name} sub={`Ashok Sen, ${i.qty}`} right={<Pill>New</Pill>} /></Card>)}
  </Screen>
)

function Check1({ s, set, send, open }: P) {
  if (!s.sent) return <Empty icon={ClipboardCheck}>A new prescription will arrive here, already typed and signed.</Empty>
  const all = s.checked.length === items.length
  return (
    <Screen>
      <Card><Row left={<Face name="Ashok Sen" />} title="Ashok Sen, 64" sub="Signed by Dr. Ananya Rao, registration shown" right={<Pill><ShieldCheck className="size-3.5" />Valid</Pill>} /></Card>
      <p className="rounded-xl bg-[#fde9e7] px-3 py-2.5 text-sm font-semibold text-[#9c2415]">Allergy: penicillin. None of these items belongs to that group.</p>
      <Card why={1} glow={!s.home} className="flex flex-col gap-3">
        <Row left={<Tile icon={ScanSearch} tone="amber" />} title={s.home ? 'Compared with 1 medicine at home' : 'He already takes a medicine at home'} sub={s.home ? 'Amlodipine 5 mg: nothing is taken twice, and there is no warning in this sample.' : 'The family shares its home list with you.'} right={s.home && <Pill><Check className="size-3.5" />Clear</Pill>} />
        {!s.home && <Btn g="home" onClick={() => { set((d) => { d.home = true }); send('pharmacist', 'patient', 'Compared with the medicines at home') }}>Compare with the home list</Btn>}
      </Card>
      {items.map((i) => {
        const on = s.checked.includes(i.id)
        return (
          <Card key={i.id} glow={on}>
            <Row left={<Tile icon={PillIcon} tone={i.out ? 'amber' : 'teal'} />} title={i.name} sub={`${i.qty} · ${i.out ? 'out of stock' : `${s.stock[i.id]} packs in stock`}`} right={
              on ? <Pill tone={i.out ? 'amber' : 'teal'}>{i.out ? (s.swap === 'yes' ? 'Other brand' : s.swap === 'no' ? 'Left out' : 'Asked') : 'Checked'}</Pill>
                : <Btn g={`check-${i.id}`} tone={i.out ? 'amber' : 'soft'} onClick={() => { set((d) => { d.checked.push(i.id); if (i.out) d.swap = 'asked' }); if (i.out) send('pharmacist', 'patient', 'Question about one medicine') }}>{i.out ? 'Offer same medicine' : 'Matches'}</Btn>
            } />
          </Card>
        )
      })}
      <Btn g="quote" disabled={!all || s.swap === 'asked' || s.quoted} onClick={() => { set((d) => { d.quoted = true }); send('pharmacist', 'patient', 'Price is ready'); open('pharmacist', 'orders') }}><Receipt className="size-4" />{s.quoted ? 'Price sent' : 'Send the price to the family'}</Btn>
    </Screen>
  )
}

function Orders({ s, set, send }: P) {
  const label = s.done ? 'Delivered' : s.picked ? 'On the way' : s.packed ? 'Packed' : s.approved ? 'Approved' : s.quoted ? 'Waiting for the family' : s.sent ? 'Checking' : ''
  return (
    <Screen>
      <Stats items={[[s.done ? 24 : 23, 'orders today'], [s.sent && !s.done ? 1 : 0, 'open now'], ['11 min', 'average check'], [s.stock.vitc, 'items out']]} />
      {s.sent ? (
        <Card glow className="flex flex-col gap-3">
          <Row left={<Tile icon={ShoppingBag} />} title="Order for Ashok Sen" sub={`${s.way} · ${rupees(total(s))}`} right={<Pill tone={s.done ? 'teal' : 'amber'}>{label}</Pill>} />
          <Btn g="pack" disabled={!s.approved || s.packed} onClick={() => { set((d) => { d.packed = true; bought(d).forEach((i) => { d.stock[i.id] = Math.max(0, d.stock[i.id] - 1) }) }); send('pharmacist', 'rider', 'Packed, ready for pickup') }}><Package className="size-4" />{s.packed ? 'Packed and sealed' : 'Pack and seal'}</Btn>
        </Card>
      ) : <Empty icon={ShoppingBag}>Orders appear here after a prescription arrives.</Empty>}
      <Card><Label>Earlier</Label><Row className="mt-3" left={<Face name="Tara Bose" size={34} />} title="Tara Bose" sub="Collected at the counter" right={<Pill tone="grey">Done</Pill>} /></Card>
    </Screen>
  )
}

function Stock({ s, set }: P) {
  return (
    <Screen>
      {items.map((i) => (
        <Card key={i.id}><Row left={<Tile icon={Boxes} tone={s.stock[i.id] < 5 ? 'amber' : 'teal'} />} title={i.name} sub={`${rupees(i.price)} · ${i.qty}`} right={<div className="flex items-center gap-2"><span className="w-8 text-center text-lg font-semibold tabular-nums">{s.stock[i.id]}</span><Btn tone="soft" label={`Order more ${i.name}`} onClick={() => set((d) => { d.stock[i.id] += 20 })}>Order 20</Btn></div>} />
          <span className="mt-3 block h-1.5 overflow-hidden rounded-full bg-black/8"><span className="block h-full rounded-full bg-[#0b7a75] transition-[width] duration-500" style={{ width: `${Math.min(100, s.stock[i.id] * 2.2)}%` }} /></span>
        </Card>
      ))}
    </Screen>
  )
}

function Trip({ s, set, send }: P) {
  if (!s.packed) return <Empty icon={Bike}>Your next delivery will appear here when it is packed.</Empty>
  if (s.done) return <Card glow><Row left={<Tile icon={PackageCheck} />} title="Delivered" sub="The code matched. The order is closed." /></Card>
  return (
    <Screen>
      <TownMap at={s.road} from="Pharmacy" to="Home" />
      <Card><Row left={<Tile icon={Package} tone="amber" />} title="Sealed bag for the Sen family" sub="12 Lake View, third floor" /></Card>
      {!s.picked ? <Btn g="pick" onClick={() => { set((d) => { d.picked = true }); send('rider', 'patient', 'Your order is on the way') }}><Bike className="size-4" />I have the bag</Btn>
        : !s.arrived ? <Btn g="arrive" tone={s.road >= 1 ? 'solid' : 'soft'} onClick={() => { set((d) => { d.arrived = true; d.road = 1 }); send('rider', 'patient', 'Joy is at the door') }}><MapPin className="size-4" />I am at the door</Btn>
        : (
          <Card glow className="flex flex-col gap-3">
            <Title sub="The family tells you the code.">Enter the handover code</Title>
            <p className="flex justify-center gap-2" aria-label="Code entered">{[0, 1, 2, 3].map((i) => <span key={i} className="flex h-12 w-11 items-center justify-center rounded-lg bg-[#eef4f4] text-2xl font-semibold tabular-nums">{s.digits[i] ?? ''}</span>)}</p>
            <Btn g="code" onClick={() => { set((d) => { d.digits = CODE; d.done = true }); send('rider', 'patient', 'Handed over safely') }}><KeyRound className="size-4" />Enter 4 8 2 7</Btn>
          </Card>
        )}
    </Screen>
  )
}
const Day = ({ s }: P) => <Screen><Stats items={[[s.done ? 9 : 8, 'deliveries'], ['14 km', 'today'], ['100%', 'codes matched'], ['7 min', 'average trip']]} /><Card><Row left={<Tile icon={ShieldCheck} />} title="You never see the medicines" sub="Bags are sealed. You see only the address and a first name." /></Card></Screen>

export const demo: Demo<S> = {
  slug: 'medicines',
  roles: [
    { key: 'patient', name: 'Patient', who: 'Riya Sen', icon: UserRound, modes: ['mobile', 'web'], apps: [
      { key: 'order', name: 'Order', icon: House, Body: (p) => (p.s.sent ? <Status {...p} /> : <Order {...p} />), badge: (s) => (s.swap === 'asked' || (s.quoted && !s.approved) ? 1 : 0) },
      { key: 'track', name: 'Follow', icon: Navigation, Body: Follow, badge: (s) => (s.arrived && !s.done ? 1 : 0) },
      { key: 'cabinet', name: 'At home', icon: PillIcon, Body: Cabinet },
    ] },
    { key: 'pharmacist', name: 'Pharmacist', who: 'Imran Qureshi', icon: Store, modes: ['web'], apps: [
      { key: 'check', name: 'Check', icon: ClipboardCheck, Body: Check1, badge: (s) => (s.sent && !s.quoted ? 1 : 0) },
      { key: 'orders', name: 'Orders', icon: ShoppingBag, Body: Orders, badge: (s) => (s.approved && !s.packed ? 1 : 0) },
      { key: 'stock', name: 'Stock', icon: Boxes, Body: Stock },
    ] },
    { key: 'rider', name: 'Delivery', who: 'Joy Mondal', icon: Bike, modes: ['mobile'], apps: [
      { key: 'trip', name: 'Trip', icon: Navigation, Body: Trip, badge: (s) => (s.packed && !s.picked ? 1 : 0) },
      { key: 'day', name: 'My day', icon: Search, Body: Day },
    ] },
  ],
  seed: () => ({ rx: false, shop: '', sent: false, checked: [], swap: '', quoted: false, way: 'Delivery', approved: false, packed: false, picked: false, road: 0, arrived: false, digits: '', done: false, refill: false, home: false, skip: [], dose: false, stock: { para: 42, ors: 18, vitc: 0 } }),
  live: (s) => s.picked && !s.arrived && s.road < 1,
  tick: (d) => { d.road = Math.min(1, d.road + 0.12) },
  steps: [
    { role: 'patient', app: 'order', at: 'rx', say: 'The prescription from the video visit is already here. Use it.', done: (s) => s.rx },
    { role: 'patient', app: 'order', at: 'shop', say: 'Choose a licensed pharmacy close to home.', done: (s) => Boolean(s.shop) },
    { role: 'patient', app: 'order', at: 'send', say: 'Send it. A pharmacist checks it before you pay anything.', done: (s) => s.sent },
    { role: 'pharmacist', app: 'check', at: 'home', say: 'The pharmacist receives the order. Compare it with what he already takes at home.', done: (s) => s.home || s.quoted },
    { role: 'pharmacist', app: 'check', at: 'check-para', say: 'Match the first medicine with the prescription.', done: (s) => s.checked.includes('para') },
    { role: 'pharmacist', app: 'check', at: 'check-ors', say: 'Match the second one.', done: (s) => s.checked.includes('ors') },
    { role: 'pharmacist', app: 'check', at: 'check-vitc', say: 'This one is out of stock. Offer another brand of the same medicine.', done: (s) => s.checked.includes('vitc') },
    { role: 'patient', app: 'order', at: 'swap', say: 'Nothing is changed in secret. Riya decides.', done: (s) => s.swap === 'yes' || s.swap === 'no' },
    { role: 'pharmacist', app: 'check', at: 'quote', say: 'Everything is checked. Send the price.', done: (s) => s.quoted },
    { role: 'patient', app: 'order', at: 'approve', say: 'See each price and the delivery fee, then approve.', done: (s) => s.approved },
    { role: 'pharmacist', app: 'orders', at: 'pack', say: 'Pack and seal the order.', done: (s) => s.packed },
    { role: 'rider', app: 'trip', at: 'pick', say: 'The delivery person collects the sealed bag.', done: (s) => s.picked },
    { role: 'rider', app: 'trip', at: 'arrive', say: 'The family follows you on the map. Tell them when you arrive.', done: (s) => s.arrived },
    { role: 'rider', app: 'trip', at: 'code', say: 'Riya says the code. Enter it, so the bag reaches the right person.', done: (s) => s.done },
    { role: 'patient', app: 'cabinet', at: 'dose', say: 'Mark the first dose. The rest of the family can see it.', done: (s) => s.dose },
    { role: 'patient', app: 'track', at: 'refill', say: 'Set a reminder, so regular medicine never runs out.', done: (s) => s.refill },
  ],
  commands: [
    { say: 'Show what is out of stock', match: /stock|out/i, run: ({ open }) => { open('pharmacist', 'stock'); return 'One item is out of stock: Vitamin C.' } },
    { say: 'Order more Vitamin C', match: /order|vitamin/i, run: ({ set, open }) => { set((d) => { d.stock.vitc += 20 }); open('pharmacist', 'stock'); return '20 packs of Vitamin C are ordered.' } },
    { say: 'Show today’s orders', match: /today|orders/i, run: ({ open }) => { open('pharmacist', 'orders'); return 'Here are today’s orders.' } },
  ],
  finale: { title: 'The right medicine, at the right door.', text: 'A pharmacist checked every item, the family agreed to the price first, and a code closed the handover.' },
}
