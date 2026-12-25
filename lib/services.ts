export type ServiceName =
  | 'Video consultation'
  | 'Clinic visit booking'
  | 'Doctor home visit'
  | 'Carezens OS'
  | 'Ambulance booking'
  | 'Blood donors and blood centres'
  | 'Medicines from local pharmacies'

export type Service = {
  /** Anchor on /services, e.g. /services#video-consultation. */
  slug: string
  name: ServiceName
  /** One line for the home page card. */
  line: string
  /** What the service is, for the services page. */
  about: string
  steps: [title: string, text: string][]
  /** Who provides the care or product, and what to know before relying on it. */
  note: string
  /**
   * What connecting the services adds to this one. Other companies offer many of the single features,
   * so describe the connection here and never claim that nobody else has a feature.
   */
  extra: {
    title: string
    /** Three things that make this service different. */
    edges: [title: string, text: string][]
    text: string
    /** Slugs of the services it hands over to. */
    joins: string[]
  }
}

export const services: Service[] = [
  {
    slug: 'video-consultation',
    name: 'Video consultation',
    line: 'Talk to a registered doctor from home, by secure video call.',
    about:
      'See a registered doctor without travelling. Choose a time that suits you, join from your phone or browser, and keep the advice and any prescription in one place.',
    steps: [
      ['Choose a doctor', 'Filter by speciality, language and fee.'],
      ['Pick a time', 'Book an open slot and get a reminder before it starts.'],
      ['Join the call', 'Speak face to face. Notes are saved to your history.'],
    ],
    note: 'The doctor decides whether a video visit is suitable, and may ask you to come in person.',
    extra: {
      title: 'The call ends. The care carries on.',
      edges: [
        ['Follow up with the same doctor', 'See the doctor you met in person, with the history you agreed to share.'],
        ['Refunds for missed consultations', 'If the doctor does not join, the applicable refund process depends on how you paid. Check the terms shown before booking.'],
        ['A prescription that moves on', 'Send it to a pharmacy near you without typing it again.'],
      ],
      text: 'Send the prescription to a pharmacy near you and book the follow-up from the same visit.',
      joins: ['medicines', 'clinic-visit'],
    },
  },
  {
    slug: 'clinic-visit',
    name: 'Clinic visit booking',
    line: 'Book a slot at a clinic and follow the live queue from your phone.',
    about:
      'Book an in-person appointment at a clinic near you. The live queue shows how many people are ahead, so you can leave home when it is nearly your turn.',
    steps: [
      ['Find a clinic', 'Compare doctors, timings and fees near you.'],
      ['Book your slot', 'The clinic confirms and you get a token number.'],
      ['Follow the queue', 'Watch your place move and arrive on time.'],
    ],
    note: 'Appointment times are confirmed by the clinic and can change if there is an emergency.',
    extra: {
      title: 'You see the same queue the front desk sees.',
      edges: [
        ['Slots from the clinic itself', 'Times come from the clinic’s own system, not from a copied list.'],
        ['Your live place in the queue', '“You are 4th. Leave in 20 minutes.”'],
        ['Told when the doctor runs late', 'You hear about a delay before you leave home.'],
      ],
      text: 'The clinic runs its day on Carezens OS, so your phone shows its real queue and not a guess.',
      joins: ['clinic-management-os', 'video-consultation'],
    },
  },
  {
    slug: 'doctor-home-visit',
    name: 'Doctor home visit',
    line: 'A registered doctor comes to you when travelling is hard.',
    about:
      'For older parents, young children or anyone who finds it hard to travel. Request a visit, see which doctor is coming, and know the fee before you confirm.',
    steps: [
      ['Request a visit', 'Share the address, the time you prefer and who needs care.'],
      ['A doctor accepts', 'See their name, registration and fee before you confirm.'],
      ['Care at home', 'Follow their arrival. The visit summary is saved for you.'],
    ],
    note: 'Home visits are for non-emergency care, where a registered doctor is available in your area.',
    extra: {
      title: 'You know who is at the door.',
      edges: [
        ['Doctors from clinics near you', 'The visit comes from a local partner clinic you can go back to.'],
        ['The fee before you book', 'You see the visit fee first, then decide.'],
        ['Notes for the whole family', 'The summary joins one family health timeline.'],
      ],
      text: 'See the doctor’s registration, follow the arrival and match a code at the door. The visit joins the same health history.',
      joins: ['medicines', 'video-consultation'],
    },
  },
  {
    slug: 'clinic-management-os',
    name: 'Carezens OS',
    line: 'One operating system for your whole clinic, from first booking to follow-up.',
    about:
      'Our flagship clinic management system. Bookings, walk-ins, queues, doctor schedules and patient records are designed to work together. Open the live preview, or book a free demo for your clinic.',
    steps: [
      ['Set up your clinic', 'Add doctors, timings and fees. We help you get started.'],
      ['Run the whole day', 'Confirm bookings, add walk-ins and move one live queue along.'],
      ['Keep records together', 'Visits, notes and follow-ups stay with the patient.'],
    ],
    note: 'Your staff see only what their role allows.',
    extra: {
      title: 'Designed to connect with your patients.',
      edges: [
        ['Joined to your patients’ app', 'Bookings, queues and shared history arrive at your front desk.'],
        ['WhatsApp reminders for patients', 'Patients are reminded without extra calls from your team.'],
        ['Setup and training support', 'The team will confirm available setup and training options during onboarding.'],
      ],
      text: 'Patients book, follow the queue and share their history in the Carezens app, and it appears at your front desk.',
      joins: ['clinic-visit', 'video-consultation'],
    },
  },
  {
    slug: 'ambulance-booking',
    name: 'Ambulance booking',
    line: 'Request an ambulance from a partner operator near you.',
    about:
      'Find a partner ambulance for hospital transfers, discharges and planned trips. See the vehicle type and the fare estimate first, then follow it on the way to you.',
    steps: [
      ['Set pickup and drop', 'Tell us where from, where to and what support is needed.'],
      ['An operator accepts', 'See the vehicle type, contact and fare estimate.'],
      ['Track the arrival', 'Follow the ambulance and share the trip with family.'],
    ],
    note: 'Ambulances are run by independent partner operators. You cannot request an ambulance through this website. In an emergency, contact your local emergency services first.',
    extra: {
      title: 'The ride home, and the care after it.',
      edges: [
        ['Local operators, checked by us', 'We check each operator’s licence and vehicle papers before listing them.'],
        ['The hospital knows you are coming', 'It is alerted before the ambulance arrives.'],
        ['The whole family can follow', 'Share one live trip with everyone who is waiting.'],
      ],
      text: 'You see the fare estimate first, the whole family can follow one trip, and a doctor’s home visit can be booked in the same app.',
      joins: ['doctor-home-visit', 'medicines'],
    },
  },
  {
    slug: 'blood',
    name: 'Blood donors and blood centres',
    line: 'Find willing donors and licensed blood centres near you.',
    about:
      'When someone in the family needs blood, finding the right contact quickly matters. Search licensed blood centres and volunteer donors nearby, then contact them directly.',
    steps: [
      ['Search by group', 'Choose the blood group and your location.'],
      ['See who is nearby', 'View licensed blood centres and donors who agreed to be contacted.'],
      ['Connect directly', 'Call the centre, or ask a donor once the hospital confirms the request.'],
    ],
    note: 'You cannot request blood through this website. Carezens does not collect, store, sell or deliver blood. Testing and issue are done only by licensed blood centres.',
    extra: {
      title: 'Centres and donors together. Numbers stay private.',
      edges: [
        ['Centres and donors in one search', 'Licensed blood centres and donors in your area, side by side.'],
        ['Donors stay in control', 'A number is shared only after the donor agrees.'],
        ['Every request confirmed by the hospital', 'Donors know that the need is real before they answer.'],
      ],
      text: 'Licensed blood centres and volunteer donors are in one list, and a donor’s number is shared only after they agree.',
      joins: ['ambulance-booking'],
    },
  },
  {
    slug: 'medicines',
    name: 'Medicines from local pharmacies',
    line: 'Order prescribed medicines from a partner pharmacy nearby.',
    about:
      'Send your prescription to a licensed pharmacy in your area. The pharmacist checks it, confirms what is in stock and tells you the price before you pay.',
    steps: [
      ['Share a prescription', 'Use one from your Carezens visit or upload your own.'],
      ['The pharmacy checks it', 'A pharmacist confirms the medicines, stock and price.'],
      ['Collect or get delivery', 'Choose what the pharmacy offers in your area.'],
    ],
    note: 'You cannot order medicines through this website. Medicines are sold and dispensed by licensed partner pharmacies. Prescription medicines need a valid prescription.',
    extra: {
      title: 'From your doctor to your local pharmacist.',
      edges: [
        ['Medicines the same day', 'From a licensed pharmacy near you, when the medicine is in stock.'],
        ['Checked by a pharmacist', 'Every item is matched with your prescription.'],
        ['Refill reminders', 'A nudge before regular medicines run out.'],
      ],
      text: 'A prescription from your Carezens visit goes straight to a pharmacist near you, who confirms stock and price before you pay.',
      joins: ['video-consultation', 'clinic-visit'],
    },
  },
]
