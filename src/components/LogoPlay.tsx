import { useEffect, useRef } from 'react'
import { WORDMARK } from './Logo'
import { mountLogoMotion, mountTabIcon } from './logoMotion'

// The horizontal logo with the bot playing its 14 s glow loop, for the header. The browser tab icon plays it too.
// Use one instance per page. `?logo=<seconds>` in the URL freezes a frame (for checking the artwork).
export function LogoPlay({ className = '' }: { className?: string }) {
  const symbol = useRef<SVGGElement>(null)

  useEffect(() => {
    const root = symbol.current
    if (!root) return
    const frame = mountLogoMotion(root, { u: 'currentColor', bot: '#E8B52F', bg: '#1D1B19' }, 'ubot')
    const frozen = new URLSearchParams(location.search).get('logo')
    if (frozen !== null) return frame(parseFloat(frozen) || 0)
    // Owner's call (2026-11-24): the logo always plays, even when the device asks for reduced motion.

    let raf = 0
    const t0 = performance.now()
    const draw = () => frame((performance.now() - t0) / 1000)
    const tick = () => {
      draw()
      raf = requestAnimationFrame(tick)
    }
    const onVisibility = () => {
      cancelAnimationFrame(raf)
      if (!document.hidden) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    document.addEventListener('visibilitychange', onVisibility)
    const stopTabIcon = mountTabIcon(root, draw, { u: '#EFE6D6', bot: '#E8B52F', bg: '#1D1B19' })
    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener('visibilitychange', onVisibility)
      stopTabIcon()
    }
  }, [])

  return (
    <svg viewBox="0 0 1027 256" aria-hidden className={`block w-auto shrink-0 overflow-visible ${className}`}>
      <g ref={symbol} transform="translate(18.5,23.5) scale(0.92)" />
      <path transform="translate(296,50.5) scale(0.62)" fill="currentColor" fillRule="evenodd" d={WORDMARK} />
    </svg>
  )
}
