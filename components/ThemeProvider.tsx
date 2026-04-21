'use client'

import { useEffect } from 'react'
import { useAppStore } from '@/store/useAppStore'

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useAppStore((state) => state.theme)

  useEffect(() => {
    // Remove all theme classes and apply the current one
    document.documentElement.classList.remove('light', 'dark', 'sepia')
    document.documentElement.classList.add(theme)
  }, [theme])

  return <>{children}</>
}
