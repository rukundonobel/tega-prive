import { useEffect, useState } from 'react'

export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false)

  useEffect(() => {
    const mediaQuery = window.matchMedia(query)
    const updateMatches = () => setMatches(mediaQuery.matches)

    updateMatches()
    mediaQuery.addEventListener('change', updateMatches)
    return () => mediaQuery.removeEventListener('change', updateMatches)
  }, [query])

  return matches
}

export function useIsMobile() {
  return useMediaQuery('(max-width: 639px), (max-width: 1023px) and (max-height: 500px) and (orientation: landscape)')
}

export function useIsDesktop() {
  return useMediaQuery('(min-width: 1024px)')
}
