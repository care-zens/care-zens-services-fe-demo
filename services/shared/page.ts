import type { Faq } from '@/lib/faq'

export type WorkflowMode = 'mobile' | 'web' | 'desktop'
export type WorkflowPerson = {
  /** Same key as the role in the workflow.tsx of this service. */
  key: string
  name: string
  modes: WorkflowMode[]
  title: string
  points: string[]
}
export type WorkflowChapter = {
  /** Whose screen is in front: a is the person who needs care, b is the other side. */
  front: 'a' | 'b'
  /** Side b is a phone, not a computer. */
  bPhone?: boolean
  label: string
  title: string
  text: string
}
export type RoomKind = 'home' | 'doctor' | 'reception' | 'waiting' | 'pharmacy' | 'dispatch' | 'ambulance' | 'road' | 'ward' | 'blood' | 'bedside' | 'door'
export type WorkflowPage = {
  slug: string
  /** The promise at the top of the page. */
  headline: string
  /** The last words of the headline, shown in the second colour. */
  accent: string
  intro: string
  /** What the 3D scene shows, for people who cannot see it. */
  scene: string
  /** What all people in the story share, such as one trip. */
  shared: string
  /** The everyday moment it starts with, when it is not the one in lib/walkthrough.ts. */
  story?: string
  /** The story in five parts. The pictures are public/workflows/<slug>/screens/<number>-a.webp and -b.webp. */
  chapters: WorkflowChapter[]
  /** Close-ups of the screens above. */
  moments: { shot: number; side: 'a' | 'b'; title: string; text: string }[]
  /** Sentences for the command box, what happens, and who the visitor becomes (a role key or watch). */
  say: { text: string; done: string; note: string; as: string }[]
  placeTitle: [title: string, accent: string]
  /** The rooms of the 3D place, in the order of the story. */
  place: { kind: RoomKind; title: string; text: string; events: string[] }[]
  people: WorkflowPerson[]
  whyTitle: [title: string, accent: string]
  /** What to choose Carezens for. Picture n is the card with why={n} in workflow.tsx, saved by scripts/capture-screens.mjs. */
  why: { /** The feature in a few words. */ short: string; need: string; title: string; text: string; as: string }[]
  /** The usual way next to the Carezens way. */
  compare: [topic: string, usual: string, here: string][]
  /** The strongest moment of the workflow. */
  proof: { title: string; text: string }
  faqs: Faq[]
  /** Length of the recorded workflow in public/workflows/<slug>/video.mp4. */
  seconds: number
  /** When each chapter starts in that recording, in seconds. */
  marks: number[]
  next: string
}

export const notYet = (what: string): Faq => ({
  question: 'Is this the real service?',
  answer: `No. This is a preview with sample data, so ${what}. Carezens is launching soon. Join early access and we will tell you when it reaches your area.`,
})

export const screenOf = (slug: string, shot: number, side: 'a' | 'b') => `/workflows/${slug}/screens/${shot}-${side}.webp`
/** The pictures for the 3D devices. */
export const shotsOf = (page: Pick<WorkflowPage, 'slug' | 'chapters'>) =>
  page.chapters.map(({ front, bPhone }, i) => ({ a: screenOf(page.slug, i + 1, 'a'), b: screenOf(page.slug, i + 1, 'b'), bPhone: Boolean(bPhone), front }))
