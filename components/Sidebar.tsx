'use client'

import React, { useEffect, useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { X, Search } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface Surah {
  number: number
  name: string
  englishName: string
  englishNameTranslation: string
  numberOfAyahs: number
  revelationType: string
}

export default function Sidebar() {
  const { isSidebarOpen, setSidebarOpen, activeSurah, setActiveSurah } = useAppStore()
  const [surahs, setSurahs] = useState<Surah[]>([])
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    fetch('https://api.alquran.cloud/v1/surah')
      .then(res => res.json())
      .then(data => {
        if (data.code === 200) {
          setSurahs(data.data)
        }
      })
      .catch(err => console.error("Error fetching surahs", err))
  }, [])

  const filteredSurahs = surahs.filter(s => 
    s.englishName.toLowerCase().includes(searchQuery.toLowerCase()) || 
    s.number.toString() === searchQuery
  )

  return (
    <>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      <motion.aside
        initial={false}
        animate={{ 
          x: isSidebarOpen ? 0 : -320,
          opacity: isSidebarOpen ? 1 : 0
        }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="fixed top-0 left-0 h-full w-80 glass-panel border-r border-t-0 border-b-0 border-l-0 z-50 flex flex-col shadow-2xl lg:shadow-none"
      >
        <div className="p-6 border-b border-[var(--panel-border)] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full bg-[var(--accent)] shadow-[0_0_10px_var(--accent-glow)] animate-pulse" />
            <h1 className="text-xl font-bold tracking-tight">Noor AI</h1>
          </div>
          <button 
            onClick={() => setSidebarOpen(false)}
            className="p-2 rounded-lg hover:bg-[var(--highlight-bg)] transition-colors lg:hidden text-[var(--text-muted)] hover:text-[var(--foreground)]"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-4 border-b border-[var(--panel-border)]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={18} />
            <input 
              type="text" 
              placeholder="Search Surah..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[var(--background)] border border-[var(--panel-border)] rounded-xl py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:border-[var(--accent)] transition-colors"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          {surahs.length === 0 ? (
            <div className="text-center py-10 text-[var(--text-muted)] text-sm">Loading Surahs...</div>
          ) : (
            filteredSurahs.map((surah) => (
              <button
                key={surah.number}
                onClick={() => {
                  setActiveSurah(surah.number)
                  if (window.innerWidth < 1024) setSidebarOpen(false)
                }}
                className={`w-full flex items-center gap-4 p-3 rounded-xl transition-all ${
                  activeSurah === surah.number 
                    ? 'bg-[var(--highlight-bg)] border border-[var(--highlight-border)]' 
                    : 'border border-transparent hover:bg-[var(--highlight-bg)]/50'
                }`}
              >
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-semibold text-sm transition-colors ${
                  activeSurah === surah.number 
                    ? 'bg-[var(--accent)] text-white' 
                    : 'bg-[var(--background)] text-[var(--text-muted)]'
                }`}>
                  {surah.number}
                </div>
                
                <div className="flex-1 text-left">
                  <div className="font-semibold text-sm mb-0.5">{surah.englishName}</div>
                  <div className="text-xs text-[var(--text-muted)]">
                    {surah.revelationType === 'Meccan' ? 'Makki' : 'Madani'} • {surah.numberOfAyahs} Ayahs
                  </div>
                </div>
                
                <div className="text-xl font-bold font-['Amiri'] text-[var(--accent)] opacity-80">
                  {surah.name.replace('سُورَةُ ', '')}
                </div>
              </button>
            ))
          )}
        </div>
      </motion.aside>
    </>
  )
}
