import { Ambulance, CalendarCheck, Droplet, House, MonitorCheck, Pill, Stethoscope, Video, type LucideIcon } from 'lucide-react'

const icons: Record<string, LucideIcon> = {
  'video-consultation': Video,
  'clinic-visit': CalendarCheck,
  'doctor-home-visit': House,
  'clinic-management-os': MonitorCheck,
  'ambulance-booking': Ambulance,
  blood: Droplet,
  medicines: Pill,
}

export function ServiceIcon({ slug, className }: { slug: string; className?: string }) {
  const Icon = icons[slug] ?? Stethoscope
  return <Icon className={className} aria-hidden="true" />
}
