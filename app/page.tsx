'use client'

import Sidebar from '@/components/Sidebar'
import Reader from '@/components/Reader'
import SurahList from '@/components/SurahList'
import { useAppStore } from '@/store/useAppStore'

export default function Home() {
  const { activeSurah } = useAppStore()

  return (
    <div className="min-h-screen w-full bg-[var(--background)] text-[var(--foreground)] transition-colors duration-300 relative selection:bg-[var(--accent)] selection:text-white">
      <Sidebar />
      <div className="w-full min-h-screen">
        {activeSurah ? <Reader /> : <SurahList />}
      </div>
    </div>
  )
}
