import { useCallback, useEffect, useState } from 'react'

function currentPath() {
  return window.location.hash.replace(/^#/, '') || '/central-academica'
}

export default function useAppRouter() {
  const [pathname, setPathname] = useState(currentPath)

  useEffect(() => {
    const handleRouteChange = () => setPathname(currentPath())
    window.addEventListener('hashchange', handleRouteChange)
    return () => window.removeEventListener('hashchange', handleRouteChange)
  }, [])

  const navigate = useCallback((path, options = {}) => {
    const nextHash = `#${path}`

    if (options.replace) {
      window.history.replaceState(null, '', nextHash)
      setPathname(path)
      return
    }

    if (window.location.hash !== nextHash) window.location.hash = path
  }, [])

  return { pathname, navigate }
}
