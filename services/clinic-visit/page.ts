import { notYet, type WorkflowPage } from '@/services/shared/page'

export const page: WorkflowPage = {
  slug: 'clinic-visit',
  headline: 'Your place in the queue, in your pocket.',
  accent: 'in your pocket.',
  intro: 'Book a visit on the phone and follow the queue live. The front desk works from the same list, so both sides always see the same number.',
  scene: 'A phone and the clinic’s front desk computer in 3D, showing the real screens of the workflow. A light travels between them when one side acts.',
  shared: 'visit',
  chapters: [
    { front: 'a', label: 'Arjun’s phone', title: 'Pick a time that really is open', text: 'The times come from the clinic’s own system, so Arjun can plan his mother’s check-up around one lunch break.' },
    { front: 'b', label: 'The front desk', title: 'The clinic confirms in one step', text: 'The request appears at the counter. There is no phone call, and nothing is written twice.' },
    { front: 'b', label: 'The front desk', title: 'One line for everyone', text: 'People who booked and people who walked in wait in the same queue. The next patient is always clear.' },
    { front: 'a', label: 'Arjun’s phone', title: 'He knows when to leave', text: 'The doctor is running late. Arjun sees his place, the new time and when to leave home, before he sets out.' },
    { front: 'a', label: 'Arjun’s phone', title: 'The visit is saved', text: 'The notes join the family’s history, with a reminder for the next check-up.' },
  ],
  moments: [
    { shot: 4, side: 'a', title: 'Your place, live', text: 'The number on the phone is the number at the counter.' },
    { shot: 3, side: 'b', title: 'Walk-ins and bookings together', text: 'The front desk works from one list.' },
    { shot: 5, side: 'a', title: 'Nothing to file at home', text: 'The visit is in the history when you leave the clinic.' },
  ],
  say: [
    { text: 'Book a check-up for my mother in my lunch break', done: 'Token A-14 is confirmed', note: 'You will see your place live', as: 'patient' },
    { text: 'Tell everyone the doctor is late', done: 'Every phone has the new time', note: 'Nobody waits for nothing', as: 'desk' },
    { text: 'Call the next patient', done: 'A-14, please come in', note: 'The phone and the counter agree', as: 'watch' },
  ],
  placeTitle: ['One token.', 'From the kitchen to the doctor.'],
  place: [
    { kind: 'home', title: 'At home', text: 'Arjun sees open times from the clinic’s own system, and leaves only when it is time.', events: ['Time confirmed', 'Leave at the right moment'] },
    { kind: 'reception', title: 'The front desk', text: 'The booking is already in the queue. Walk-ins join the same line.', events: ['One step to confirm', 'One queue for everyone'] },
    { kind: 'waiting', title: 'The waiting room', text: 'The screen, the counter and the phone show the same number.', events: ['Token A-14 is next', 'Delay told to everyone'] },
    { kind: 'doctor', title: 'The doctor’s room', text: 'The visit ends, and the notes go to the family’s history.', events: ['Notes saved', 'Reminder set'] },
  ],
  people: [
    { key: 'patient', name: 'Patient', modes: ['mobile', 'web'], title: 'Leave home at the right time', points: ['Ask for a time that comes from the clinic itself', 'See how many people are ahead of you', 'Hear about a delay before you leave'] },
    { key: 'desk', name: 'Front desk', modes: ['desktop', 'web'], title: 'One line for everyone', points: ['Confirm a booking in one step', 'Put walk-ins and app bookings in the same queue', 'Tell everyone at once when the doctor is late'] },
  ],
  whyTitle: ['Why Carezens','for a clinic visit.'],
  why: [
    { short: 'Help ready at the door, such as a wheelchair', need: 'She cannot walk far', title: 'The clinic prepares before she arrives', text: 'Ask for a wheelchair at the door, or someone who speaks her language. The front desk sees it with the booking.', as: 'patient' },
    { short: 'Your questions reach the doctor first', need: 'Questions are forgotten in the room', title: 'The doctor sees your questions first', text: 'Choose them while you wait. After the visit they stay with the notes.', as: 'patient' },
    { short: 'Keep your token when you are late', need: 'You are stuck in traffic', title: 'Your token is kept', text: 'Tell the clinic that you are behind. The next person goes in first, and you do not start again.', as: 'patient' },
  ],
  compare: [
    ['Finding a time', 'You call until someone answers.', 'You see open times from the clinic’s own system.'],
    ['Waiting', 'You sit for an hour and ask again and again.', 'You see your place, and when to leave home.'],
    ['When the doctor is late', 'You find out in the waiting room.', 'Your phone tells you before you leave.'],
    ['Walk-ins', 'Two lists, and an argument at the counter.', 'One queue that both sides can see.'],
  ],
  proof: { title: 'Two screens. One queue.', text: 'The patient’s phone and the clinic’s screen show the same line. The front desk calls the next patient, and the phone updates in the same second.' },
  faqs: [
    notYet('no clinic receives your booking'),
    { question: 'What does the clinic use?', answer: 'The front desk in this workflow is a small part of Carezens OS, our system for clinics. You can open its full preview too.' },
    { question: 'Can the time still change?', answer: 'Yes. Emergencies happen, and the clinic confirms every time. You are told when it moves.' },
    { question: 'Do other people see my name?', answer: 'The waiting room screen in the workflow shows only token numbers.' },
  ],
  seconds: 54,
  marks: [0, 9.5, 16.4, 23.2, 43.8],
  next: 'doctor-home-visit',
}
