import { notYet, type WorkflowPage } from '@/services/shared/page'

export const page: WorkflowPage = {
  slug: 'blood',
  headline: 'One request. The right people answer.',
  accent: 'The right people answer.',
  intro: 'Follow one request from the family to the hospital, the blood centre and a donor who chooses to help.',
  scene: 'The family’s phone, the hospital’s and blood centre’s computers and the donor’s phone in 3D, showing the real screens of the workflow.',
  shared: 'request',
  chapters: [
    { front: 'a', label: 'The family’s phone', title: 'Ask once, in one place', text: 'Sana’s brother needs two units before his operation. Licensed centres and willing donors are in one search.' },
    { front: 'b', label: 'The hospital’s screen', title: 'The hospital confirms the need', text: 'No donor is asked until the hospital has checked the request against the patient’s file.' },
    { front: 'b', label: 'The blood centre’s screen', title: 'The centre keeps what it has', text: 'One unit is reserved at once. For the other, nearby donors of the right group are asked.' },
    { front: 'b', bPhone: true, label: 'The donor’s phone', title: 'The donor decides, in private', text: 'Aditi sees a confirmed need close to her. The family cannot see her name or number unless she agrees.' },
    { front: 'a', label: 'The family’s phone', title: 'Both units arrive in time', text: 'Each step is visible: confirmed, kept, donated, tested and delivered to the hospital.' },
  ],
  moments: [
    { shot: 4, side: 'b', title: 'A donor can say no', text: 'Nobody is told, and somebody else is asked.' },
    { shot: 2, side: 'b', title: 'Every request is real', text: 'A hospital stands behind it.' },
    { shot: 5, side: 'a', title: 'Tested before it is given', text: 'Only a licensed centre tests and issues blood.' },
  ],
  say: [
    { text: 'Find 2 units of O+ for an operation tomorrow', done: '1 unit is kept, 4 donors are near', note: 'After the hospital confirms', as: 'family' },
    { text: 'Ask me as a donor', done: 'A confirmed need near you', note: 'You can say no in private', as: 'donor' },
    { text: 'Show which units are tested', done: 'Tested and ready to issue', note: 'By the licensed centre only', as: 'centre' },
  ],
  placeTitle: ['Two units.', 'Four places, one request.'],
  place: [
    { kind: 'home', title: 'The family’s home', text: 'Sana’s brother needs two units before his operation. She asks once.', events: ['One request', 'Centres and donors'] },
    { kind: 'ward', title: 'The hospital', text: 'The hospital checks the request against the patient’s file. Only then is anyone asked.', events: ['Need confirmed', 'Group checked'] },
    { kind: 'bedside', title: 'A donor’s home', text: 'Aditi sees a confirmed need. Her name stays hidden unless she says yes.', events: ['Asked in private', 'Free to say no'] },
    { kind: 'blood', title: 'The blood centre', text: 'A licensed centre takes, tests and issues the blood.', events: ['Donation tested', 'Both units issued'] },
  ],
  people: [
    { key: 'family', name: 'Family', modes: ['mobile', 'web'], title: 'Ask once', points: ['See licensed centres and willing donors together', 'Send one request instead of fifty messages', 'Watch each step until the blood arrives'] },
    { key: 'hospital', name: 'Hospital', modes: ['web'], title: 'Confirm that the need is real', points: ['Check the request against the patient’s file', 'Confirm it before any donor is asked', 'See when both units are ready'] },
    { key: 'centre', name: 'Blood centre', modes: ['web'], title: 'Stock, testing and issue', points: ['Keep a unit for a confirmed patient', 'Ask nearby donors for the rest', 'Record the tests before anything is issued'] },
    { key: 'donor', name: 'Donor', modes: ['mobile'], title: 'Hidden until you say yes', points: ['Be asked only when a hospital confirmed the need', 'Say no without anyone knowing', 'Share your number only if you agree'] },
  ],
  whyTitle: ['Why Carezens','for blood.'],
  why: [
    { short: 'Donors check first if they can give', need: 'Donors travel, and are sent home', title: 'Three private questions come first', text: 'Donors check for themselves whether they can give today. The licensed centre checks again and decides.', as: 'donor' },
    { short: 'A second donor on standby', need: 'One donation cannot be used', title: 'A second donor is on standby', text: 'The centre keeps one more willing donor ready, so the family does not start again.', as: 'centre' },
    { short: 'The request closes by itself', need: 'Old messages travel for weeks', title: 'The request closes by itself', text: 'When both units are ready, the other donors are told. Nobody is called about a need that is over.', as: 'family' },
  ],
  compare: [
    ['Searching', 'Messages in every group you know.', 'Centres and willing donors in one search.'],
    ['Is it real?', 'Nobody can tell which message is true.', 'The hospital confirms the need first.'],
    ['The donor’s number', 'It is passed around for years.', 'It is hidden until the donor agrees.'],
    ['Safety', 'Families have to ask about testing.', 'Only a licensed centre tests and issues blood.'],
  ],
  proof: { title: 'Say no, and nobody knows.', text: 'A donor can answer “Not this time”. The family is never told the name, and another donor is asked instead.' },
  faqs: [
    notYet('no centre or donor is contacted'),
    { question: 'Someone needs blood now. What should I do?', answer: 'Speak to the hospital first. It can contact licensed blood centres directly. You cannot request blood through this website.' },
    { question: 'Does Carezens sell or store blood?', answer: 'No. Carezens does not collect, store, sell or deliver blood. Only licensed blood centres test and issue it.' },
    { question: 'Can a donor say no?', answer: 'Always. In this design a donor’s name and number stay hidden unless they agree.' },
  ],
  seconds: 40,
  marks: [0, 2.5, 5.3, 12.2, 29.4],
  next: 'video-consultation',
}
