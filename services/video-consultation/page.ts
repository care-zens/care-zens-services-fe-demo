import { notYet, type WorkflowPage } from '@/services/shared/page'

export const page: WorkflowPage = {
  slug: 'video-consultation',
  headline: 'A doctor tonight. Without leaving home.',
  accent: 'Without leaving home.',
  intro: 'Book a doctor, join the call, and receive a signed prescription on the phone. The doctor sees the shared history before the visit begins.',
  scene: 'A phone and a doctor’s laptop in 3D, showing the real screens of the workflow. A light travels between them when one side acts.',
  shared: 'visit',
  chapters: [
    { front: 'a', label: 'Riya’s phone', title: 'Find a doctor who is awake now', text: 'It is late, and Riya’s father has a fever. She sees who is available tonight, which languages they speak, and the full fee.' },
    { front: 'b', label: 'The doctor’s screen', title: 'The history arrives before the patient', text: 'The doctor opens what the family agreed to share: the allergy, the last readings and the medicines he takes.' },
    { front: 'a', label: 'Riya’s phone', title: 'One tap, face to face', text: 'The phone rings when the doctor is ready. Riya joins from the same place, with nothing to install or set up.' },
    { front: 'b', label: 'The doctor’s screen', title: 'An unsafe medicine is stopped', text: 'The doctor picks a penicillin by mistake. The patient is allergic, so it cannot be added or signed.' },
    { front: 'a', label: 'Riya’s phone', title: 'The prescription is already there', text: 'It is typed, signed and saved. Riya sends it to a pharmacy with one tap, and books the follow-up.' },
  ],
  moments: [
    { shot: 4, side: 'b', title: 'Allergies are checked, not remembered', text: 'The warning appears before the doctor can sign.' },
    { shot: 1, side: 'a', title: 'The full fee, before you book', text: 'No surprise at the end of the call.' },
    { shot: 5, side: 'a', title: 'Advice you can read again', text: 'Saved for the whole family, in plain words.' },
  ],
  say: [
    { text: 'Find a doctor who speaks Hindi tonight', done: 'Dr. Ananya Rao, 21:30 tonight', note: 'The full fee is shown first', as: 'patient' },
    { text: 'Show me what the doctor sees', done: 'The shared history is open', note: 'The allergy is at the top', as: 'doctor' },
    { text: 'Send the prescription to a pharmacy', done: 'Signed, and sent as it is', note: 'Nobody types it again', as: 'watch' },
  ],
  placeTitle: ['One fever.', 'Four places that work as one.'],
  place: [
    { kind: 'home', title: 'Riya’s home', text: 'It is late, and the clinic is closed. Riya finds a doctor from the sofa.', events: ['Fee shown first', 'History shared by choice'] },
    { kind: 'doctor', title: 'The doctor’s desk', text: 'The allergy and the last readings are on the screen before the call starts.', events: ['Unsafe medicine stopped', 'Prescription signed'] },
    { kind: 'pharmacy', title: 'The pharmacy', text: 'The same prescription arrives typed and signed. Nobody guesses the handwriting.', events: ['Checked by a pharmacist', 'Price approved at home'] },
    { kind: 'door', title: 'The front door', text: 'The medicines arrive, and the advice stays in the family’s records.', events: ['Handover with a code', 'Follow-up booked'] },
  ],
  people: [
    { key: 'patient', name: 'Patient', modes: ['mobile', 'web'], title: 'Book, talk, and keep the advice', points: ['Filter doctors by language and see the full fee', 'Join with one tap when the doctor calls', 'Send the prescription to a pharmacy without typing it'] },
    { key: 'doctor', name: 'Doctor', modes: ['web', 'mobile'], title: 'History first, then the call', points: ['See allergies and readings the patient agreed to share', 'Mark what you hear, and check the drafted notes', 'Get stopped before an unsafe medicine is signed'] },
  ],
  whyTitle: ['Why Carezens','for a video visit.'],
  why: [
    { short: 'Family in another city joins the call', need: 'The family lives in different cities', title: 'Your brother joins the same call', text: 'Add one family member while the call is on. Everyone hears the advice from the doctor, not from memory.', as: 'patient' },
    { short: 'Medicine plan in English, Hindi or Bengali', need: 'Father does not read English', title: 'The day plan is in his language', text: 'Morning, afternoon and night, in English, Hindi or Bengali. The medicine name stays as it is on the pack.', as: 'patient' },
    { short: 'Continues by voice on a weak connection', need: 'The connection is weak', title: 'The visit goes on by voice', text: 'Turn the picture off and keep talking. It is still the same visit, the same doctor and the same fee.', as: 'patient' },
  ],
  compare: [
    ['Before the call', 'You explain your history again to someone new.', 'The doctor has the history you chose to share.'],
    ['Writing the prescription', 'Allergies depend on memory.', 'A medicine that clashes with a known allergy is stopped.'],
    ['After the call', 'You photograph the prescription and send it around.', 'It goes to a pharmacy near you as it is.'],
    ['The follow-up', 'You start again with another doctor.', 'You book the same doctor from the same visit.'],
  ],
  proof: { title: 'Unsafe choices are stopped.', text: 'When a doctor selects a medicine the patient is allergic to, it is blocked before the prescription can be signed.' },
  faqs: [
    notYet('no doctor joins and nothing is paid'),
    { question: 'Does the workflow use my camera or microphone?', answer: 'No. The call is simulated, and the page cannot use your camera or microphone.' },
    { question: 'Can every problem be treated by video?', answer: 'No. The doctor decides whether a video visit is suitable, and may ask you to come in person.' },
    { question: 'Who can see the health history?', answer: 'Only the doctor you book, and only when you agree to share it.' },
  ],
  seconds: 51,
  marks: [0, 9.3, 16.5, 26.3, 33.1],
  next: 'medicines',
}
