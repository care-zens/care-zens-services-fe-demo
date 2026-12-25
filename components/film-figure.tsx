import { ChevronRight } from 'lucide-react'
import { FilmPlayer } from '@/components/film-player'
import { filmSeconds, filmTranscript, type Film } from '@/lib/film'

export function FilmTranscript({ film, className = '' }: { film: Film; className?: string }) {
  return (
    <details className={`group text-sm ${className}`}>
      <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1 font-medium hover:underline [&::-webkit-details-marker]:hidden">
        <ChevronRight className="size-4 transition-transform group-open:rotate-90" aria-hidden="true" />
        Read the video as text<span className="sr-only">: {film.title}</span>
      </summary>
      <ol className="flex list-decimal flex-col gap-1.5 pt-1 pb-3 pl-9 leading-relaxed">
        {filmTranscript(film).map((line, i) => (
          <li key={i}>{line}</li>
        ))}
      </ol>
    </details>
  )
}

/** A video with its transcript. Add `filmJsonLd(film)` to the page's structured data as well. */
export function FilmFigure({ film }: { film: Film }) {
  return (
    <div data-assistant-id={film.id.replace('carezens', 'video')}>
      <FilmPlayer id={film.id} title={film.title} seconds={filmSeconds(film)} />
      <FilmTranscript film={film} className="mt-2" />
    </div>
  )
}
