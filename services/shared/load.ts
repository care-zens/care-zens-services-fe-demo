import type { Demo } from './types'

// Each demo is its own download, made only when someone launches it.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const loadWorkflow: Record<string, () => Promise<{ demo: Demo<any> }>> = {
  'video-consultation': () => import('@/services/video-consultation/workflow'),
  'clinic-visit': () => import('@/services/clinic-visit/workflow'),
  'doctor-home-visit': () => import('@/services/doctor-home-visit/workflow'),
  'ambulance-booking': () => import('@/services/ambulance-booking/workflow'),
  'blood': () => import('@/services/blood/workflow'),
  'medicines': () => import('@/services/medicines/workflow'),
}
