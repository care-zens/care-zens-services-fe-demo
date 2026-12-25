import { notYet, type WorkflowPage } from '@/services/shared/page'

export const page: WorkflowPage = {
  slug: 'ambulance-booking',
  headline: 'One trip. Everyone who cares can follow it.',
  accent: 'Everyone who cares can follow it.',
  intro: 'The family, the operator, the driver and the hospital share one live trip. Each update reaches everyone at once.',
  scene: 'The family’s phone, the operator’s computer and the driver’s phone in 3D, showing the real screens of the workflow. A light travels between them when one side acts.',
  shared: 'trip',
  story: 'Kabir’s grandfather has a planned hospital admission, and he cannot sit in a car.',
  chapters: [
    { front: 'a', label: 'The family’s phone', title: 'Choose the support he needs', text: 'Grandfather has a planned admission and cannot sit in a car. Kabir picks a vehicle with oxygen and sees the estimate.' },
    { front: 'b', label: 'The operator’s screen', title: 'The right vehicle, not just any vehicle', text: 'The operator sees what the patient needs, and which nearby unit has it.' },
    { front: 'b', bPhone: true, label: 'The driver’s phone', title: 'The driver sees one clear next step', text: 'Oxygen and stretcher are checked before leaving. When the patient is on board, one tap alerts the hospital.' },
    { front: 'b', label: 'The hospital’s screen', title: 'The hospital is ready first', text: 'It sees who is coming and in how many minutes, and keeps a bed with oxygen.' },
    { front: 'a', label: 'The family’s phone', title: 'Everyone follows the same trip', text: 'The family at home sees the same map, and that a nurse is waiting at the entrance.' },
  ],
  moments: [
    { shot: 1, side: 'a', title: 'An estimate before you ask', text: 'Each kind of vehicle shows its price.' },
    { shot: 4, side: 'b', title: 'A bed kept on the way', text: 'The hospital prepares while the ambulance is still driving.' },
    { shot: 5, side: 'a', title: 'No more calls to the person inside', text: 'Share the live trip with the people who worry.' },
  ],
  say: [
    { text: 'Plan a hospital trip with oxygen for 5 pm', done: 'Unit 1 is assigned', note: 'Estimate ₹1,650, shown first', as: 'family' },
    { text: 'Assign the nearest unit with oxygen', done: 'Suresh Pal, 1.2 km away', note: 'Oxygen and stretcher checked', as: 'operator' },
    { text: 'Tell the hospital who is coming', done: 'Bed 12 is kept', note: 'A nurse waits at the entrance', as: 'watch' },
  ],
  placeTitle: ['One planned trip.', 'Four teams that know.'],
  place: [
    { kind: 'home', title: 'The family’s home', text: 'Grandfather has a planned admission and cannot sit in a car. The family sees the estimate first.', events: ['Support chosen', 'Estimate shown'] },
    { kind: 'dispatch', title: 'The operator', text: 'The operator sees what the patient needs, and which nearby unit has it.', events: ['Right vehicle', 'Driver assigned'] },
    { kind: 'ambulance', title: 'The ambulance', text: 'Oxygen and stretcher are checked before leaving. The family follows on the map.', events: ['Oxygen checked', 'Trip shared'] },
    { kind: 'ward', title: 'The hospital', text: 'The bed is ready while the ambulance is still driving.', events: ['Bed 12 kept', 'Handover signed'] },
  ],
  people: [
    { key: 'family', name: 'Family', modes: ['mobile', 'web'], title: 'Know the fare and the minute', points: ['Choose a stretcher, oxygen or a wheelchair', 'See the estimate before you ask', 'Share one live trip with everyone at home'] },
    { key: 'operator', name: 'Operator', modes: ['web'], title: 'Send the right vehicle', points: ['See what support the patient needs', 'Assign the nearest unit that has it', 'Watch every vehicle on one map'] },
    { key: 'driver', name: 'Driver', modes: ['mobile'], title: 'Only the next thing to do', points: ['Check oxygen and stretcher before leaving', 'Alert the hospital with one tap', 'Get the right entrance and bed on the way'] },
    { key: 'hospital', name: 'Hospital', modes: ['web'], title: 'Ready before the doors open', points: ['See who is coming and in how many minutes', 'Keep a bed with the right support', 'Tell the family that you are ready'] },
  ],
  whyTitle: ['Why Carezens','for a planned trip.'],
  why: [
    { short: 'Help on the stairs, without a lift', need: 'Third floor, no lift', title: 'Help on the stairs is part of the request', text: 'Two helpers bring a stair chair to the door. Nobody has to find neighbours at the last minute.', as: 'family' },
    { short: 'Admission papers sent ahead', need: 'A long line at the admission desk', title: 'The papers arrive before he does', text: 'The doctor’s letter, the insurance card and the medicine list reach the hospital during the trip.', as: 'family' },
    { short: 'The estimate, line by line', need: 'Nobody explains the fare', title: 'The estimate is open, line by line', text: 'Vehicle, distance, oxygen and stairs. Anything extra is asked first, never added.', as: 'family' },
  ],
  compare: [
    ['Finding one', 'You call number after number.', 'One request reaches partner operators nearby.'],
    ['The fare', 'It is settled in a hurry, at the gate.', 'You see an estimate before you ask.'],
    ['The hospital', 'It finds out when the doors open.', 'It is alerted while you are on the way.'],
    ['The family', 'Everyone calls the person inside.', 'Everyone follows the same trip.'],
  ],
  proof: { title: 'The bed is ready first.', text: 'When the driver confirms “Patient is on board”, the hospital sees who is coming and keeps a bed, before the ambulance arrives.' },
  faqs: [
    notYet('no ambulance is sent'),
    { question: 'What should I do in an emergency?', answer: 'Call your local emergency number first. Carezens is not an emergency service, and you cannot request an ambulance through this website.' },
    { question: 'Who runs the ambulances?', answer: 'Independent partner operators. We check their licence and vehicle papers before they are listed.' },
    { question: 'Are the prices in the workflow real?', answer: 'No, they are samples. Each operator sets its own fares, and you see the estimate before you confirm.' },
  ],
  seconds: 48,
  marks: [0, 6, 20, 23.4, 30.3],
  next: 'blood',
}
