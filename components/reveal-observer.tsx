'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'

/**
 * Fades in elements marked with `data-reveal` as they scroll into view.
 * Only elements still below the screen are hidden, and only once this script runs, so the page
 * is complete without JavaScript and nothing visible ever flickers. Styles are in globals.css.
 */
export function RevealObserver() {
  const pathname = usePathname()

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.setAttribute('data-reveal', 'in')
          observer.unobserve(entry.target)
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    const waiting = [...document.querySelectorAll('[data-reveal=""]')].filter((el) => el.getBoundingClientRect().top > window.innerHeight)
    for (const element of waiting) {
      element.setAttribute('data-reveal', 'hidden')
      observer.observe(element)
    }
    return () => {
      observer.disconnect()
      for (const element of waiting) {
        if (element.getAttribute('data-reveal') === 'hidden') element.setAttribute('data-reveal', '')
      }
    }
  }, [pathname])

  return null
}
