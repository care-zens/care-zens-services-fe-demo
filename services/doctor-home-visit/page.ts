import { notYet, type WorkflowPage } from '@/services/shared/page'

export const page: WorkflowPage = {
  slug: 'doctor-home-visit',
  headline: 'The doctor comes. You know who is at the door.',
  accent: 'You know who is at the door.',
  intro: 'Ask for a visit, see the doctor and the fee, follow the arrival, and match the code at the door.',
  scene: 'The family’s phone and the doctor’s phone in 3D, showing the real screens of the workflow. A light travels between them when one side acts.',
  shared: 'visit',
  chapters: [
    { front: 'a', bPhone: true, label: 'The family’s phone', title: 'Say who needs care', text: 'Grandmother cannot manage the stairs. Meera asks for a doctor this evening and says what it is about.' },
    { front: 'a', bPhone: true, label: 'The family’s phone', title: 'See the doctor and the fee first', text: 'A doctor from a nearby clinic accepts. Meera sees the name, the registration and the full fee, then decides.' },
    { front: 'b', bPhone: true, label: 'The doctor’s phone', title: 'The address opens only now', text: 'The doctor gets the address after the family says yes. Both sides follow the same drive.' },
    { front: 'b', bPhone: true, label: 'The doctor’s phone', title: 'A code for the door', text: 'The same four figures are on both phones. If they do not match, the door stays closed.' },
    { front: 'a', bPhone: true, label: 'The family’s phone', title: 'The family keeps the summary', text: 'Readings, advice and the next step are signed at the bedside and shared with a brother far away.' },
  ],
  moments: [
    { shot: 4, side: 'a', title: 'You know who is at the door', text: 'The code on your phone must match the doctor’s.' },
    { shot: 2, side: 'a', title: 'Decide with the full price', text: 'Travel is included, and shown before you confirm.' },
    { shot: 5, side: 'a', title: 'One timeline for the family', text: 'Home, clinic and video visits sit together.' },
  ],
  say: [
    { text: 'Send a doctor for my grandmother this evening', done: 'Dr. Nikhil Menon can come', note: '₹900, travel included', as: 'patient' },
    { text: 'Show me the route the doctor takes', done: 'The address opens now', note: 'Only after the family says yes', as: 'doctor' },
    { text: 'Check who is at the door', done: 'The code is the same on both phones', note: 'Now you can open', as: 'watch' },
  ],
  placeTitle: ['One visit.', 'From the clinic to the bedside.'],
  place: [
    { kind: 'home', title: 'The family’s home', text: 'Grandmother cannot manage the stairs, so Meera asks for a doctor to come.', events: ['Who needs care', 'What it is about'] },
    { kind: 'doctor', title: 'A clinic nearby', text: 'A doctor sees the request without the address, and offers to come.', events: ['Registration shown', 'Full fee shown'] },
    { kind: 'road', title: 'On the way', text: 'The address opens after the family says yes. Both sides follow the same drive.', events: ['Live on the map', 'Arrival in minutes'] },
    { kind: 'door', title: 'The front door', text: 'Both phones show the same code. A stranger cannot guess it.', events: ['Code matches', 'The door opens'] },
    { kind: 'bedside', title: 'At the bedside', text: 'Readings and advice are signed here and shared with the family.', events: ['Summary signed', 'Brother has a copy'] },
  ],
  people: [
    { key: 'patient', name: 'Family', modes: ['mobile', 'web'], title: 'Decide first, then open the door', points: ['See the doctor, the registration and the full fee', 'Follow the car on the map', 'Open the door only when the code matches'] },
    { key: 'doctor', name: 'Doctor', modes: ['mobile'], title: 'The whole visit on one phone', points: ['Accept visits near your clinic', 'Get the address only after the family confirms', 'Measure, write and sign at the bedside'] },
  ],
  whyTitle: ['Why Carezens','for a home visit.'],
  why: [
    { short: 'The doctor’s bag is packed for the problem', need: 'The right tools stay at the clinic', title: 'The bag is packed for this visit', text: 'The list follows from what the family said, so the doctor arrives with what is needed.', as: 'doctor' },
    { short: 'The doctor asks again after two days', need: 'After the visit, silence', title: 'The doctor asks again after two days', text: 'Better, same or worse. One tap is enough, and the doctor knows whom to call.', as: 'patient' },
    { short: 'Someone you trust hears who comes and goes', need: 'Grandmother is alone at home', title: 'Someone you trust is told', text: 'They hear when the doctor arrives, and when the doctor leaves.', as: 'patient' },
  ],
  compare: [
    ['Finding a doctor', 'You ask neighbours for a number.', 'Doctors from clinics near you answer your request.'],
    ['The fee', 'You hear it when the visit is over.', 'You see it in full before you say yes.'],
    ['At the door', 'You hope it is the right person.', 'A code on both phones has to match.'],
    ['Afterwards', 'A paper that gets lost.', 'A signed summary in the family’s timeline.'],
  ],
  proof: { title: 'A stranger cannot guess the code.', text: 'The same four figures are on the family’s phone and the doctor’s phone. If they do not match, the door stays closed.' },
  faqs: [
    notYet('no doctor will visit you'),
    { question: 'Is this for emergencies?', answer: 'No. Home visits are for care that can wait. In an emergency, contact your local emergency services first.' },
    { question: 'When does the doctor see my address?', answer: 'In this design, only after you have seen the doctor and the fee and confirmed the visit.' },
    { question: 'Will it work where I live?', answer: 'It depends on the doctors near you. Tell us your location in early access.' },
  ],
  seconds: 47,
  marks: [0, 6, 16.1, 19.6, 33.5],
  next: 'ambulance-booking',
}
