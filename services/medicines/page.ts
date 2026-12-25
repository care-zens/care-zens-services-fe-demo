import { notYet, type WorkflowPage } from '@/services/shared/page'

export const page: WorkflowPage = {
  slug: 'medicines',
  headline: 'From the doctor’s signature to your door.',
  accent: 'to your door.',
  intro: 'A signed prescription goes to a licensed pharmacy, is checked by a pharmacist and arrives with a handover code. Every price is shown first.',
  scene: 'The family’s phone, the pharmacist’s computer and the delivery phone in 3D, showing the real screens of the workflow. A light travels between them when one side acts.',
  shared: 'order',
  chapters: [
    { front: 'a', label: 'Riya’s phone', title: 'Start from the prescription', text: 'The one from the video visit is already here, typed and signed. Riya picks a licensed pharmacy close to home.' },
    { front: 'b', label: 'The pharmacist’s screen', title: 'A pharmacist checks every item', text: 'Each medicine is matched with the prescription. One is out of stock, so the pharmacist offers the same medicine from another brand.' },
    { front: 'a', label: 'Riya’s phone', title: 'Approve the price, then pay', text: 'Every item and the delivery fee are listed. Nothing is packed until Riya agrees.' },
    { front: 'b', bPhone: true, label: 'The delivery phone', title: 'A sealed bag leaves the pharmacy', text: 'The delivery person picks it up, and the family follows on the map.' },
    { front: 'b', bPhone: true, label: 'The delivery phone', title: 'A code closes the order', text: 'Riya says the code at the door, so the bag reaches the right person.' },
  ],
  moments: [
    { shot: 3, side: 'a', title: 'Every price on one page', text: 'You approve before you pay.' },
    { shot: 2, side: 'b', title: 'Checked by a pharmacist', text: 'Allergies are shown next to the items.' },
    { shot: 5, side: 'b', title: 'The right door', text: 'The order closes only with the family’s code.' },
  ],
  say: [
    { text: 'Order the medicines from tonight’s visit', done: 'Lakeside Pharmacy has it', note: 'No photo, no typing', as: 'patient' },
    { text: 'One brand is out of stock', done: 'The same medicine, another brand', note: 'The family decides', as: 'pharmacist' },
    { text: 'Bring it to the right door', done: 'Handover code entered', note: 'The bag reached Riya', as: 'watch' },
  ],
  placeTitle: ['One prescription.', 'Checked at every stop.'],
  place: [
    { kind: 'home', title: 'Riya’s home', text: 'The prescription from the video visit is already here. Riya picks a licensed pharmacy.', events: ['Nothing typed again', 'Pharmacy chosen'] },
    { kind: 'pharmacy', title: 'The pharmacy', text: 'A pharmacist matches every item, and asks before a brand is changed.', events: ['Allergies checked', 'Price sent first'] },
    { kind: 'road', title: 'On the way', text: 'A sealed bag leaves the pharmacy, and the family follows it on the map.', events: ['Sealed bag', 'Live on the map'] },
    { kind: 'door', title: 'The front door', text: 'Riya says the code, so the bag reaches the right person.', events: ['Code entered', 'Reminder set'] },
  ],
  people: [
    { key: 'patient', name: 'Patient', modes: ['mobile', 'web'], title: 'Agree before you pay', points: ['Use the prescription from your visit', 'Decide yourself when a brand is changed', 'See each price and the delivery fee'] },
    { key: 'pharmacist', name: 'Pharmacist', modes: ['web'], title: 'Check, ask, pack', points: ['Match every item with a signed prescription', 'Offer the same medicine when one is out', 'Keep stock right without a second list'] },
    { key: 'rider', name: 'Delivery', modes: ['mobile'], title: 'The right door, every time', points: ['Pick up a sealed bag', 'Let the family follow you on the map', 'Close the order with a code'] },
  ],
  whyTitle: ['Why Carezens','for medicines.'],
  why: [
    { short: 'Compared with the medicines at home', need: 'He already takes something else', title: 'New medicines are compared with the old', text: 'The pharmacist checks the order against the list at home, so nothing is taken twice.', as: 'pharmacist' },
    { short: 'Leave out what you already have', need: 'You pay for what you already have', title: 'Leave out what is at home', text: 'Mark it before you approve, and the total changes. The “use before” date is next to every item.', as: 'patient' },
    { short: 'The family sees that the dose is taken', need: 'Did father take his dose?', title: 'The family sees it, without a call', text: 'One tap marks the dose. A son or daughter in another city sees it too.', as: 'patient' },
  ],
  compare: [
    ['Reading the prescription', 'Someone guesses the handwriting.', 'It arrives typed and signed by the doctor.'],
    ['Out of stock', 'You get another brand and find out at home.', 'The pharmacist asks you first.'],
    ['The price', 'You hear the total at the counter.', 'You approve every line before you pay.'],
    ['Handover', 'The bag is left with whoever opens.', 'A code proves it reached the right person.'],
  ],
  proof: { title: 'Nothing changes in secret.', text: 'One medicine in the workflow is out of stock. The pharmacist cannot replace it until the family says yes.' },
  faqs: [
    notYet('no medicine is ordered'),
    { question: 'Who sells the medicines?', answer: 'Licensed partner pharmacies sell and dispense them. Carezens connects you to a pharmacy near you.' },
    { question: 'Can I order without a prescription?', answer: 'Prescription medicines need a valid prescription, and the pharmacist checks it. Rules depend on local law.' },
    { question: 'Does every pharmacy deliver?', answer: 'No. Each pharmacy decides whether it offers delivery, collection or both, and you see it before you choose.' },
  ],
  seconds: 58,
  marks: [0, 9.5, 26.4, 33.2, 40.3],
  next: 'clinic-visit',
}
