import { services } from '@/lib/services'
import { walkthroughFlows } from '@/lib/walkthrough'

/**
 * The script of every video on the site. components/film draws it, scripts/render-videos.mjs records it,
 * and the players read chapters, length and transcript from here. After changing a text that appears in
 * a video, record the videos again.
 */
export type Scene =
  | { kind: 'intro' | 'promise' | 'pledges' | 'end'; seconds: number }
  | { kind: 'story'; slug: string; seconds: number }
  | { kind: 'step'; slug: string; step: number; seconds: number }
  | { kind: 'edges'; slug: string; seconds: number }

export type Film = {
  id: string
  title: string
  description: string
  scenes: Scene[]
}

export const promises: [title: string, text: string][] = [
  ['The price comes first', 'You see the fee or the estimate before you confirm.'],
  ['Partners are checked', 'We check registration and licence details before anyone goes live.'],
  ['Your data stays yours', 'You decide who sees your health history. We never sell it.'],
  ['One account for the family', 'Parents, children and you, in one place you control.'],
]

/** The promises that belong to one service. Their words are in lib/services.ts. */
export const pledges = (
  [
    ['video-consultation', 1],
    ['medicines', 0],
    ['ambulance-booking', 1],
    ['blood', 2],
    ['clinic-management-os', 2],
  ] as const
).map(([slug, edge]) => {
  const [title, text] = services.find((service) => service.slug === slug)!.extra.edges[edge]
  return { slug, title, text }
})

const flowOf = (slug: string) => walkthroughFlows.find((flow) => flow.slug === slug)!
const serviceOf = (slug: string) => services.find((service) => service.slug === slug)!

// The moments from each walkthrough that tell its story fastest.
const highlights: Record<string, number[]> = {
  'video-consultation': [1, 3, 4],
  'clinic-visit': [2, 3, 4],
  'doctor-home-visit': [1, 2, 3],
  'clinic-management-os': [0, 2, 3],
  'ambulance-booking': [1, 3, 4],
  blood: [1, 2, 3],
  medicines: [0, 1, 2],
}

export const tour: Film = {
  id: 'carezens-tour',
  title: 'Carezens: the full tour',
  description: 'A tour of the seven Carezens services, including Carezens OS, and how they work together.',
  scenes: [
    { kind: 'intro', seconds: 4 },
    ...services.flatMap(({ slug }): Scene[] => [
      ...highlights[slug].map((step): Scene => ({ kind: 'step', slug, step, seconds: 2.6 })),
      { kind: 'edges', slug, seconds: 2.7 },
    ]),
    { kind: 'promise', seconds: 4 },
    { kind: 'pledges', seconds: 5 },
    { kind: 'end', seconds: 4.5 },
  ],
}

export const serviceFilms: Film[] = services.map(({ slug, name, about }) => ({
  id: `carezens-${slug}`,
  title: `How ${name} works`,
  description: about,
  scenes: [
    { kind: 'story', slug, seconds: 3.4 },
    ...flowOf(slug).steps.map((_, step): Scene => ({ kind: 'step', slug, step, seconds: 3.2 })),
    { kind: 'edges', slug, seconds: 4 },
    { kind: 'end', seconds: 3 },
  ],
}))

export const filmFor = (slug: string) => serviceFilms.find((film) => film.id === `carezens-${slug}`)!

export const filmSeconds = (film: Film) => film.scenes.reduce((sum, scene) => sum + scene.seconds, 0)

/** Where each part of the film starts, for the chapter buttons. */
export function filmChapters(film: Film) {
  const chapters: { title: string; start: number }[] = []
  let start = 0
  for (const scene of film.scenes) {
    const title = 'slug' in scene ? flowOf(scene.slug).tab : { intro: 'Welcome', promise: 'Our promise', pledges: 'Our promise', end: 'Join early access' }[scene.kind]
    if (chapters.at(-1)?.title !== title) chapters.push({ title, start })
    start += scene.seconds
  }
  return chapters
}

/** Everything the film shows, as text. */
export function filmTranscript(film: Film): string[] {
  return film.scenes.map((scene) => {
    switch (scene.kind) {
      case 'intro':
        return 'Carezens. Every kind of care. One connected plan. Seven services, one app.'
      case 'story':
        return `${serviceOf(scene.slug).name}. ${flowOf(scene.slug).story}`
      case 'step': {
        const step = flowOf(scene.slug).steps[scene.step]
        return `${step.title}. ${step.text} ${step.other.who}: ${lower(step.other.does)}.`
      }
      case 'edges': {
        const service = serviceOf(scene.slug)
        return `What makes the difference in ${service.name}: ${service.extra.edges.map(([title]) => lower(title)).join('; ')}.`
      }
      case 'promise':
        return `Principles guiding the build: ${promises.map(([title]) => lower(title)).join('; ')}.`
      case 'pledges':
        return `Principles for our services: ${pledges.map(({ title }) => lower(title)).join('; ')}.`
      case 'end':
        return 'Join early access free at carezens.com.'
    }
  })
}

/** Starts with a small letter, but keeps names such as WhatsApp and SMS. */
function lower(text: string) {
  return text.replace(/^[A-Z](?=[a-z]*\b)/, (letter) => letter.toLowerCase())
}
