import { useEffect, useRef, useState } from 'react'
import type { Theme } from '../types'

const STORAGE_KEY = 'skillio-theme'
const SWITCH_CLASS = 'theme-switching'
const SWITCH_MS = 300

function storedTheme(): Theme {
  return localStorage.getItem(STORAGE_KEY) === 'dark' ? 'dark' : 'light'
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(storedTheme)
  const firstRender = useRef(true)

  useEffect(() => {
    const root = document.documentElement
    // Ease colours only when the admin switches theme, not on first paint.
    const animate = !firstRender.current
    firstRender.current = false
    if (animate) root.classList.add(SWITCH_CLASS)

    root.classList.toggle('dark', theme === 'dark')
    localStorage.setItem(STORAGE_KEY, theme)

    if (!animate) return
    const timer = window.setTimeout(() => root.classList.remove(SWITCH_CLASS), SWITCH_MS)
    return () => {
      window.clearTimeout(timer)
      root.classList.remove(SWITCH_CLASS)
    }
  }, [theme])

  return [theme, setTheme] as const
}
