import {
  Accessibility,
  Bike,
  Bot,
  Building2,
  Bus,
  CalendarDays,
  Car,
  CarTaxiFront,
  FileText,
  Globe2,
  GraduationCap,
  Handshake,
  Landmark,
  Lightbulb,
  type LucideIcon,
  MapPinned,
  Megaphone,
  Network,
  Plane,
  Scale,
  ShieldCheck,
  Smartphone,
  TrainFront,
  Truck,
  Users,
} from 'lucide-react'
import React from 'react'

/** Icons staff can pick for feature cards. Keep keys stable: they are stored in the database. */
export const iconMap = {
  taxi: { icon: CarTaxiFront, label: 'Taxi' },
  car: { icon: Car, label: 'Car / black car' },
  rideshare: { icon: Smartphone, label: 'Ride-hail app' },
  bus: { icon: Bus, label: 'Bus / motorcoach' },
  rail: { icon: TrainFront, label: 'Transit / rail' },
  bike: { icon: Bike, label: 'Bike / scooter' },
  accessible: { icon: Accessibility, label: 'Paratransit / accessibility' },
  robot: { icon: Bot, label: 'Autonomous vehicle / robot' },
  delivery: { icon: Truck, label: 'Delivery / logistics' },
  drone: { icon: Plane, label: 'Drone / air mobility' },
  shield: { icon: ShieldCheck, label: 'Safety' },
  scale: { icon: Scale, label: 'Regulation / fairness' },
  landmark: { icon: Landmark, label: 'Government' },
  globe: { icon: Globe2, label: 'International' },
  network: { icon: Network, label: 'Network / data' },
  users: { icon: Users, label: 'People / community' },
  handshake: { icon: Handshake, label: 'Partnership' },
  lightbulb: { icon: Lightbulb, label: 'Innovation' },
  megaphone: { icon: Megaphone, label: 'Advocacy' },
  file: { icon: FileText, label: 'Report / document' },
  calendar: { icon: CalendarDays, label: 'Event' },
  education: { icon: GraduationCap, label: 'Education / scholarship' },
  map: { icon: MapPinned, label: 'Map / location' },
  building: { icon: Building2, label: 'Organization' },
} satisfies Record<string, { icon: LucideIcon; label: string }>

export type IconName = keyof typeof iconMap

export const iconOptions = Object.entries(iconMap).map(([value, { label }]) => ({ label, value }))

export const IconByName: React.FC<{ name?: string | null; className?: string }> = ({ name, className }) => {
  const entry = name && name in iconMap ? iconMap[name as IconName] : null
  if (!entry) return null
  const Icon = entry.icon
  return <Icon aria-hidden className={className} strokeWidth={1.75} />
}
