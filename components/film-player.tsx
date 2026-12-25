'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Play } from 'lucide-react'

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.round(seconds % 60)).padStart(2, '0')}`

/** Shows only the poster until someone presses play, so the video costs nothing to visitors who skip it. The videos are silent and carry their own captions. */
export function FilmPlayer({ id, title, seconds, file = `/films/${id}` }: { id: string; title: string; seconds: number; file?: string }) {
  const [started, setStarted] = useState(false)

  return (
    <div className="aspect-video overflow-hidden rounded-3xl bg-ink shadow-2xl ring-1 shadow-primary/20 ring-black/5">
      {started ? (
        <video
          ref={(video) => video?.focus({ preventScroll: true })}
          className="size-full"
          src={`${file}.mp4`}
          poster={`${file}.webp`}
          aria-label={title}
          controls
          autoPlay
          muted
          playsInline
          preload="none"
        />
      ) : (
        <button type="button" onClick={() => {
            setStarted(true)
          }}
          className="group relative block size-full focus-visible:ring-4 focus-visible:ring-accent focus-visible:outline-none focus-visible:ring-inset">
          <Image
            src={`${file}.webp`}
            alt=""
            fill
            sizes="(min-width: 1152px) 520px, (min-width: 1024px) 45vw, calc(100vw - 48px)"
            className="object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none"
          />
          <span className="absolute inset-0 bg-ink/35 transition-colors group-hover:bg-ink/15" />
          <span className="absolute inset-0 m-auto flex size-18 items-center justify-center rounded-full bg-accent text-accent-foreground shadow-xl transition-transform duration-300 group-hover:scale-110 motion-reduce:transition-none">
            <span className="play-ring absolute inset-0 rounded-full bg-accent" aria-hidden="true" />
            <Play className="relative ml-1 size-7 fill-current" aria-hidden="true" />
          </span>
          <span className="absolute right-4 bottom-4 rounded-full bg-ink px-3 py-1 text-sm font-semibold text-white">
            <span className="sr-only">Play video: {title}, </span>
            {clock(seconds)}
          </span>
        </button>
      )}
    </div>
  )
}
