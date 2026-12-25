/** The small calculators. The numbers are examples, and every formula is this simple on purpose. */
export type Calc = {
  title: [title: string, accent: string]
  sub: string
  fields: { key: string; label: string; min: number; max: number; value: number; unit: string }[]
  /** `level` is 0 to 1, for the bar and the colour. */
  result: (v: Record<string, number>) => { label: string; value: string; level: number; tip: string }
}

const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`
const time = (minutes: number) => (minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h${minutes % 60 ? ` ${minutes % 60} min` : ''}`)

export const calcs: Record<string, Calc> = {
  'video-consultation': {
    title: ['How much of your evening', 'do you get back?'],
    sub: 'Move the sliders to your own trip to a clinic.',
    fields: [
      { key: 'way', label: 'Travel, one way', min: 5, max: 90, value: 35, unit: 'min' },
      { key: 'wait', label: 'Time in the waiting room', min: 0, max: 120, value: 45, unit: 'min' },
      { key: 'people', label: 'People who come along', min: 0, max: 4, value: 1, unit: '' },
    ],
    result: ({ way, wait, people }) => {
      const saved = way * 2 + wait
      return { label: 'Time a video visit can save', value: time(saved), level: Math.min(1, saved / 240), tip: people ? `For everyone together that is ${time(saved * (people + 1))}. The doctor still tells you when you should be seen in person.` : 'The doctor still tells you when you should be seen in person.' }
    },
  },
  'clinic-visit': {
    title: ['See when to leave home,', 'before you leave.'],
    sub: 'Move the sliders. This is the sum the queue does for you.',
    fields: [
      { key: 'ahead', label: 'People before you', min: 0, max: 20, value: 6, unit: '' },
      { key: 'each', label: 'Minutes for each patient', min: 5, max: 25, value: 10, unit: 'min' },
      { key: 'way', label: 'Your way to the clinic', min: 0, max: 60, value: 20, unit: 'min' },
    ],
    result: ({ ahead, each, way }) => {
      const wait = ahead * each
      const spare = wait - way
      return spare > 5
        ? { label: 'Leave home in', value: time(spare), level: Math.min(1, spare / 180), tip: `Your turn is in about ${time(wait)}. You can spend ${time(spare)} of that at home, not in a waiting room.` }
        : { label: 'Leave home', value: 'now', level: 0.05, tip: wait ? `Your turn is in about ${time(wait)}, and the way takes ${time(way)}.` : 'Nobody is before you.' }
    },
  },
  'doctor-home-visit': {
    title: ['What does one clinic trip', 'ask of your family?'],
    sub: 'Move the sliders to a trip with someone who finds it hard to walk.',
    fields: [
      { key: 'ready', label: 'Getting ready and down the stairs', min: 5, max: 60, value: 30, unit: 'min' },
      { key: 'way', label: 'Travel, one way', min: 5, max: 90, value: 30, unit: 'min' },
      { key: 'wait', label: 'Waiting and seeing the doctor', min: 10, max: 150, value: 60, unit: 'min' },
      { key: 'people', label: 'People who help', min: 1, max: 4, value: 2, unit: '' },
    ],
    result: ({ ready, way, wait, people }) => {
      const trip = ready + way * 2 + wait
      return { label: 'Family time for one trip', value: time(trip * people), level: Math.min(1, (trip * people) / 720), tip: `Each person gives ${time(trip)}. With a home visit, only the doctor travels.` }
    },
  },
  'ambulance-booking': {
    title: ['See the fare', 'before you ask.'],
    sub: 'Move the sliders to a planned trip. The prices are examples.',
    fields: [
      { key: 'km', label: 'Distance', min: 1, max: 60, value: 9, unit: 'km' },
      { key: 'helpers', label: 'Helpers to carry the patient', min: 0, max: 3, value: 1, unit: '' },
      { key: 'oxygen', label: 'Oxygen on the way', min: 0, max: 120, value: 30, unit: 'min' },
    ],
    result: ({ km, helpers, oxygen }) => {
      const parts: [string, number][] = [['vehicle', 700], ['distance', km * 40], ['helpers', helpers * 200], ['oxygen', oxygen * 5]]
      const sum = parts.reduce((all, [, n]) => all + n, 0)
      return { label: 'Example estimate', value: `₹${sum.toLocaleString('en-IN')}`, level: Math.min(1, sum / 4300), tip: `${parts.filter(([, n]) => n).map(([name, n]) => `${name[0].toUpperCase()}${name.slice(1)} ₹${n.toLocaleString('en-IN')}`).join(', ')}. In an emergency, do not compare prices: call your local emergency number.` }
    },
  },
  blood: {
    title: ['How many donors', 'should be asked?'],
    sub: 'Move the sliders. Asking the right number means fewer calls for everyone.',
    fields: [
      { key: 'need', label: 'Units the hospital needs', min: 1, max: 8, value: 3, unit: '' },
      { key: 'have', label: 'Units the centre can keep', min: 0, max: 8, value: 1, unit: '' },
      { key: 'yes', label: 'Donors who can come, out of 10', min: 1, max: 10, value: 3, unit: '' },
    ],
    result: ({ need, have, yes }) => {
      const missing = Math.max(0, need - have)
      const ask = Math.ceil((missing * 10) / yes)
      return missing
        ? { label: 'Donors to ask', value: String(ask), level: Math.min(1, ask / 30), tip: `The centre keeps ${count(Math.min(have, need), 'unit')}. ${count(missing, 'more is', 'more are')} needed, so ${count(ask, 'nearby donor is', 'nearby donors are')} asked, not a whole city.` }
        : { label: 'Donors to ask', value: '0', level: 0.03, tip: 'The blood centre has enough. No donor is disturbed.' }
    },
  },
  medicines: {
    title: ['When does your', 'medicine run out?'],
    sub: 'Move the sliders to a medicine that is taken every day.',
    fields: [
      { key: 'day', label: 'Tablets a day', min: 1, max: 6, value: 2, unit: '' },
      { key: 'left', label: 'Tablets left at home', min: 0, max: 90, value: 14, unit: '' },
      { key: 'way', label: 'Days a delivery may take', min: 0, max: 5, value: 1, unit: '' },
    ],
    result: ({ day, left, way }) => {
      const days = Math.floor(left / day)
      const order = days - way - 1
      return { label: 'You have enough for', value: count(days, 'day'), level: Math.min(1, days / 45), tip: order > 0 ? `Order again in ${count(order, 'day')}, and there is always one spare day. A month needs ${day * 30} tablets.` : `Order today. A month needs ${day * 30} tablets.` }
    },
  },
}
