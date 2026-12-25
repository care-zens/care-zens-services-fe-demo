import type { ServiceName } from '@/lib/services'

/** Captions for the animated walkthrough. The matching phone screens are in components/walkthrough/screens.tsx. */
export type WalkthroughStep = {
  title: string
  text: string
  trust: string
  /** What the other person is doing at that moment. `from` says who acted: the app user ("you") or the other side ("them"). */
  other: { from: 'you' | 'them'; who: string; does: string }
}
export type WalkthroughFlow = {
  /** Same slug as the service in lib/services.ts. */
  slug: string
  /** Ticked on the early-access form when someone joins from this story. */
  service: ServiceName
  tab: string
  /** The everyday moment that opens this service. Sample stories, not real customers. */
  story: string
  /** How the story ends. */
  relief: string
  /** Slug of the service that the story continues with. */
  next: string
  steps: WalkthroughStep[]
}

export const walkthroughFlows: WalkthroughFlow[] = [
  {
    slug: 'video-consultation',
    service: 'Video consultation',
    tab: 'Video consult',
    story: 'It is 11 pm. Riya’s father has a fever, and the clinic is closed.',
    relief: 'Her father is resting, and the doctor’s advice is saved.',
    next: 'medicines',
    steps: [
      { title: 'Find a doctor', text: 'Search by speciality, language and fee.', trust: 'Registration checks before listing', other: { from: 'them', who: 'Doctor', does: 'Has opened evening slots' } },
      { title: 'Pick a time', text: 'See open slots and the full fee before you book.', trust: 'Full price shown first', other: { from: 'you', who: 'Doctor', does: 'Sees your booking' } },
      { title: 'Sign in with a code', text: 'A one-time code comes to your phone. There is no password to remember.', trust: 'OTP sign-in', other: { from: 'them', who: 'Carezens', does: 'Sends your one-time code' } },
      { title: 'Join the call', text: 'Speak face to face from your phone or browser.', trust: 'Private to you and your doctor', other: { from: 'them', who: 'Doctor', does: 'Is on the call with you' } },
      { title: 'Keep the summary', text: 'Advice and any prescription are saved to your history.', trust: 'Only you decide who sees it', other: { from: 'them', who: 'Doctor', does: 'Signs the summary' } },
    ],
  },
  {
    slug: 'clinic-visit',
    service: 'Clinic visit booking',
    tab: 'Clinic visit',
    story: 'Arjun has one lunch break to take his mother for a check-up.',
    relief: 'They saw the doctor, and Arjun was back at work on time.',
    next: 'clinic-management-os',
    steps: [
      { title: 'Search near you', text: 'Compare doctors, timings and fees at clinics nearby.', trust: 'Registration checks before listing', other: { from: 'them', who: 'Clinic', does: 'Keeps its timings up to date' } },
      { title: 'Pick your slot', text: 'Choose a day and time that suits you.', trust: 'Full price shown first', other: { from: 'you', who: 'Front desk', does: 'Receives your request' } },
      { title: 'The clinic confirms', text: 'You get a token number and a reminder.', trust: 'Confirmed by the clinic itself', other: { from: 'them', who: 'Front desk', does: 'Confirms your token' } },
      { title: 'Follow the live queue', text: 'Watch your place move and leave home at the right time.', trust: 'Live status', other: { from: 'them', who: 'Front desk', does: 'Calls in the next patient' } },
      { title: 'See the doctor', text: 'Your past visits are ready before you sit down.', trust: 'Shared with your consent', other: { from: 'you', who: 'Doctor', does: 'Opens the history you shared' } },
      { title: 'History saved', text: 'Every visit and follow-up stays in one place.', trust: 'Private health records', other: { from: 'them', who: 'Doctor', does: 'Adds the visit notes' } },
    ],
  },
  {
    slug: 'doctor-home-visit',
    service: 'Doctor home visit',
    tab: 'Doctor at home',
    story: 'Meera’s grandmother cannot manage the stairs. The doctor comes to her.',
    relief: 'She was seen in her own chair, with her family beside her.',
    next: 'medicines',
    steps: [
      { title: 'Request a visit', text: 'Tell us who needs care, where and when.', trust: 'For non-emergency care', other: { from: 'you', who: 'Doctors nearby', does: 'Receive your request' } },
      { title: 'A doctor accepts', text: 'See their name, registration and fee, then confirm.', trust: 'Registration shown to you', other: { from: 'them', who: 'Doctor', does: 'Accepts your visit' } },
      { title: 'Follow the arrival', text: 'Watch the doctor on the way to your door.', trust: 'Live status', other: { from: 'them', who: 'Doctor', does: 'Is on the way to you' } },
      { title: 'Match the visit code', text: 'Check the code at the door, so you know it is the right person.', trust: 'Code checked at the door', other: { from: 'you', who: 'Doctor', does: 'Shows the matching code' } },
      { title: 'Care at home', text: 'The visit summary is saved for you and your family.', trust: 'Private health records', other: { from: 'them', who: 'Doctor', does: 'Writes the visit summary' } },
    ],
  },
  {
    slug: 'clinic-management-os',
    service: 'Carezens OS',
    tab: 'Carezens OS',
    story: 'Monday morning. Priya runs the front desk, and every chair is taken.',
    relief: 'One system runs the whole morning, and Priya’s phone has stopped ringing.',
    next: 'video-consultation',
    steps: [
      { title: 'Bookings come in', text: 'Online requests reach your front desk as they happen.', trust: 'You control your calendar', other: { from: 'them', who: 'Patient', does: 'Books from home' } },
      { title: 'Confirm in one tap', text: 'The patient is told straight away, so there are fewer calls.', trust: 'You approve every booking', other: { from: 'you', who: 'Patient', does: 'Gets the confirmation' } },
      { title: 'Run one queue', text: 'Walk-ins and online bookings wait in the same line.', trust: 'Live status for patients', other: { from: 'you', who: 'Patient', does: 'Sees the queue move' } },
      { title: 'The doctor is ready', text: 'History opens before the patient walks in.', trust: 'Shared with patient consent', other: { from: 'them', who: 'Patient', does: 'Agreed to share their history' } },
      { title: 'Records stay organised', text: 'Visits, notes and follow-ups are easy to find.', trust: 'Staff see only what they need', other: { from: 'you', who: 'Patient', does: 'Gets a follow-up reminder' } },
    ],
  },
  {
    slug: 'ambulance-booking',
    service: 'Ambulance booking',
    tab: 'Ambulance',
    story: 'Kabir’s grandfather is coming home from hospital, and he cannot sit in a car.',
    relief: 'He is home, and the whole family knew when to open the door.',
    next: 'doctor-home-visit',
    steps: [
      { title: 'Set pickup and drop', text: 'For transfers, discharges and planned trips.', trust: 'In an emergency, contact local services first', other: { from: 'you', who: 'Operators nearby', does: 'See your trip' } },
      { title: 'Choose the vehicle', text: 'See the type of support and a fare estimate.', trust: 'Fare estimate shown first', other: { from: 'them', who: 'Operator', does: 'Shares the fare estimate' } },
      { title: 'An operator accepts', text: 'You get the vehicle number and a contact.', trust: 'Verified partner operators', other: { from: 'them', who: 'Operator', does: 'Assigns a vehicle and driver' } },
      { title: 'Track the arrival', text: 'Follow the ambulance on the map.', trust: 'Live status', other: { from: 'them', who: 'Driver', does: 'Shares the live location' } },
      { title: 'Keep family informed', text: 'Share the trip with the people who are waiting.', trust: 'You choose who can see it', other: { from: 'you', who: 'Your family', does: 'Follows the same trip' } },
    ],
  },
  {
    slug: 'blood',
    service: 'Blood donors and blood centres',
    tab: 'Blood',
    story: 'Sana’s brother needs O+ blood before his operation.',
    relief: 'The family knows who to call, and nobody had to beg strangers.',
    next: 'ambulance-booking',
    steps: [
      { title: 'Choose the blood group', text: 'Add your location and how soon it is needed.', trust: 'In an emergency, ask your hospital first', other: { from: 'you', who: 'Carezens', does: 'Looks near the hospital' } },
      { title: 'See who is nearby', text: 'Licensed blood centres and volunteer donors, in one list.', trust: 'Licensed blood centres', other: { from: 'them', who: 'Blood centre', does: 'Is listed with its licence' } },
      { title: 'Send a request', text: 'The hospital confirms it. Then a donor decides whether to share their number.', trust: 'Donors agree before contact', other: { from: 'them', who: 'Donor', does: 'Agrees to be contacted' } },
      { title: 'Connect directly', text: 'Call the centre or the donor. Testing happens at the blood centre.', trust: 'Carezens never sells blood', other: { from: 'them', who: 'Blood centre', does: 'Guides you on what to do next' } },
    ],
  },
  {
    slug: 'medicines',
    service: 'Medicines from local pharmacies',
    tab: 'Medicines',
    story: 'Riya has the prescription, but she does not want to leave her father alone.',
    relief: 'The medicines came to the door. Riya never left his side.',
    next: 'clinic-visit',
    steps: [
      { title: 'Share the prescription', text: 'Use one from your visit, or upload a photo.', trust: 'Valid prescription needed', other: { from: 'you', who: 'Pharmacy', does: 'Receives the prescription' } },
      { title: 'A pharmacist checks it', text: 'A licensed pharmacy near you reviews every item.', trust: 'Licensed partner pharmacies', other: { from: 'them', who: 'Pharmacist', does: 'Checks every item' } },
      { title: 'See stock and price', text: 'Know what is available and what it costs before you pay.', trust: 'Full price shown first', other: { from: 'them', who: 'Pharmacy', does: 'Confirms stock and price' } },
      { title: 'Collect or get delivery', text: 'Choose what the pharmacy offers in your area.', trust: 'Live order status', other: { from: 'them', who: 'Pharmacy', does: 'Packs your order' } },
      { title: 'Safe handover', text: 'A one-time code makes sure it reaches the right person.', trust: 'Code checked at handover', other: { from: 'you', who: 'Delivery person', does: 'Enters your code' } },
    ],
  },
]
