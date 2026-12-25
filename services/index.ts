import { services } from '@/lib/services'
import { page as videoConsultation } from './video-consultation/page'
import { page as clinicVisit } from './clinic-visit/page'
import { page as doctorHomeVisit } from './doctor-home-visit/page'
import { page as ambulanceBooking } from './ambulance-booking/page'
import { page as blood } from './blood/page'
import { page as medicines } from './medicines/page'

/**
 * Every service has its own folder here:
 *   page.ts    the words of its page and the parts of its story
 *   workflow.tsx   its clickable screens, sample data and steps
 * Its screens and videos are in public/workflows/<slug>. What all of them use is in services/shared.
 * Everything in a workflow is invented: no real people, clinics, prices or bookings.
 */
export const workflowPages = [videoConsultation, clinicVisit, doctorHomeVisit, ambulanceBooking, blood, medicines]

export const workflowFor = (slug: string) => workflowPages.find((page) => page.slug === slug)
export { workflowPath, launchPath } from './paths'
export const serviceFor = (slug: string) => services.find((service) => service.slug === slug)!

/** Services where someone may be looking for real help. */
export const notReal: Record<string, string> = {
  'ambulance-booking': 'This is a sample workflow and cannot send an ambulance. In an emergency, call your local emergency number.',
  blood: 'This is a sample workflow and cannot find real blood. In an emergency, ask your hospital or the nearest licensed blood centre.',
}
