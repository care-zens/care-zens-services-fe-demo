import type { ComponentType } from 'react'
import type { LucideIcon } from 'lucide-react'

/** How a person's screen is shown: a phone, a browser window or a desktop app. */
export type Mode = 'mobile' | 'web' | 'desktop'

export type Api<S> = {
  s: S
  /** Changes the shared sample data. Every device redraws from it. */
  set: (change: (draft: S) => void) => void
  /** Shows a message travelling from one person's device to another, and writes it in the activity list. */
  send: (from: string, to: string, text: string) => void
  /** Opens an app on someone's device. */
  open: (role: string, app: string) => void
}

export type AppDef<S> = {
  key: string
  name: string
  icon: LucideIcon
  Body: ComponentType<Api<S>>
  /** Number shown on the icon when something waits there. */
  badge?: (s: S) => number
}

export type RoleDef<S> = {
  key: string
  /** What the person is, such as "Driver". */
  name: string
  /** The sample person or place. */
  who: string
  icon: LucideIcon
  modes: Mode[]
  apps: AppDef<S>[]
}

export type Step<S> = {
  role: string
  app: string
  /** The `g` of the button to press. */
  at: string
  say: string
  done: (s: S) => boolean
}

export type Command<S> = { say: string; match: RegExp; run: (api: Api<S>) => string }

export type Demo<S> = {
  slug: string
  /** The person who needs care comes first. */
  roles: RoleDef<S>[]
  seed: () => S
  steps: Step<S>[]
  /** What the command bar on the provider's screen understands. */
  commands: Command<S>[]
  /** Runs every second while `live` says so, for things that move by themselves. */
  live?: (s: S) => boolean
  tick?: (draft: S) => void
  finale: { title: string; text: string }
}
