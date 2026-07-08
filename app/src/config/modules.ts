import {
  BadgeDollarSign,
  Bot,
  Camera,
  ClipboardList,
  FileSignature,
  FileText,
  Mail,
  ReceiptText,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export type ModuleKey =
  | 'estimate'
  | 'proposal'
  | 'email'
  | 'scope'
  | 'invoice'
  | 'contract'
  | 'inspection'

export type OptionalField = 'customer' | 'phone' | 'email' | 'address'

export interface ModuleConfig {
  key: ModuleKey
  /** All-caps title shown on the capture screen. */
  title: string
  /** Home-card label. */
  label: string
  sublabel: string
  icon: LucideIcon
  hints: string[]
  optionalFields: OptionalField[]
  /** Inspection is the only module with a photo picker (Master Spec §4.4). */
  photos: boolean
  /** Result-screen segmented tabs when the module produces a bundle. */
  bundleTabs?: string[]
}

const ALL_OPTIONAL: OptionalField[] = ['customer', 'phone', 'email', 'address']

// One config object drives the single Capture screen — never seven copies (Blueprint §4).
export const MODULES: Record<ModuleKey, ModuleConfig> = {
  estimate: {
    key: 'estimate',
    title: 'ESTIMATE',
    label: 'Estimate',
    sublabel: 'Price it fast',
    icon: BadgeDollarSign,
    hints: [
      'Replace 50 feet of privacy fence with pressure-treated pine',
      'Water heater swap, 50 gallon gas, second floor closet',
      'Paint 3 bedroom interior, walls and trim, ~1,400 sq ft',
    ],
    optionalFields: ALL_OPTIONAL,
    photos: false,
    bundleTabs: ['Estimate', 'Scope', 'Email'],
  },
  proposal: {
    key: 'proposal',
    title: 'PROPOSAL',
    label: 'Proposal',
    sublabel: 'Win the job',
    icon: FileText,
    hints: [
      'Full kitchen remodel proposal, good-better-best options',
      'Re-roof 2,000 sq ft, architectural shingles, tear-off',
      'Deck build, 300 sq ft composite with railing',
    ],
    optionalFields: ALL_OPTIONAL,
    photos: false,
  },
  email: {
    key: 'email',
    title: 'EMAIL',
    label: 'Email',
    sublabel: 'Say it right',
    icon: Mail,
    hints: [
      'Follow up on the fence quote I sent last week',
      'Let the customer know we are running an hour late',
      'Ask for the 50% deposit before we schedule',
    ],
    optionalFields: ['customer', 'email'],
    photos: false,
  },
  scope: {
    key: 'scope',
    title: 'SCOPE OF WORK',
    label: 'Scope of Work',
    sublabel: 'Define the job',
    icon: ClipboardList,
    hints: [
      'Bathroom remodel: demo, plumbing, tile, vanity, paint',
      'Fence install: 150 LF cedar, one gate, haul-off',
      'Interior repaint: walls, trim, doors, two coats',
    ],
    optionalFields: ALL_OPTIONAL,
    photos: false,
  },
  invoice: {
    key: 'invoice',
    title: 'INVOICE',
    label: 'Invoice',
    sublabel: 'Get paid',
    icon: ReceiptText,
    hints: [
      'Invoice the Miller fence job, 50% deposit already paid',
      'Final invoice for the water heater install',
      'Bill for the annual backflow test, three devices',
    ],
    optionalFields: ALL_OPTIONAL,
    photos: false,
    bundleTabs: ['Invoice'],
  },
  contract: {
    key: 'contract',
    title: 'CONTRACT',
    label: 'Contract',
    sublabel: 'Protect yourself',
    icon: FileSignature,
    hints: [
      'Contract for the fence install, 50% down, balance on completion',
      'Kitchen remodel agreement, three payment milestones',
      'Roofing contract with weather-delay clause',
    ],
    optionalFields: ALL_OPTIONAL,
    photos: false,
  },
  inspection: {
    key: 'inspection',
    title: 'INSPECTION',
    label: 'Inspection',
    sublabel: 'Document it',
    icon: Camera,
    hints: [
      'Roof inspection, three lifted shingles near the ridge vent',
      'Pre-purchase walkthrough, note the water stain in the ceiling',
      'Panel inspection, double-tapped breaker on circuit 12',
    ],
    optionalFields: ALL_OPTIONAL,
    photos: true,
  },
}

// Ask AI is a card on Home but routes to chat, not the document generator.
export const ASK_AI_CARD = {
  key: 'ask' as const,
  label: 'Ask AI',
  sublabel: 'Anything else',
  icon: Bot,
}

export const HOME_MODULE_ORDER: ModuleKey[] = [
  'proposal',
  'estimate',
  'email',
  'scope',
  'invoice',
  'contract',
  'inspection',
]
