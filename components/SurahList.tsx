'use client'

import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Search, Sparkles, Menu, Settings2 } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'

interface Surah {
  number: number
  name: string
  englishName: string
  englishNameTranslation: string
  numberOfAyahs: number
  revelationType: string
}

export default function SurahList() {
  const [surahs, setSurahs] = useState<Surah[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const { setActiveSurah, setSidebarOpen, theme, setTheme, setSettingsOpen } = useAppStore()

  useEffect(() => {
    fetch('https://api.alquran.cloud/v1/surah')
      .then(res => res.json())
      .then(data => {
        if (data.code === 200) {
          setSurahs(data.data)
        }
      })
      .catch(err => console.error("Error fetching surahs", err))
      .finally(() => setLoading(false))
  }, [])

  const filteredSurahs = surahs.filter(s => 
    s.englishName.toLowerCase().includes(searchQuery.toLowerCase()) || 
    s.englishNameTranslation.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.number.toString() === searchQuery
  )

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05
      }
    }
  }

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  }

  return (
    <div className="flex-1 flex flex-col h-screen overflow-hidden relative">
      {/* Top Navigation */}
      <header className="glass-panel border-b border-[var(--panel-border)] p-4 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg hover:bg-[var(--highlight-bg)] transition-colors lg:hidden"
          >
            <Menu size={24} />
          </button>
          <div className="font-bold text-xl tracking-tight hidden md:block">
            <span className="text-[var(--accent)]">Noor</span> AI
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Theme Switcher */}
          <div className="hidden sm:flex bg-[var(--background)] p-1 rounded-lg border border-[var(--panel-border)] mr-2">
            {(['light', 'dark', 'sepia'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTheme(t)}
                className={`px-3 py-1 text-xs font-medium rounded-md capitalize transition-colors ${
                  theme === t ? 'bg-[var(--accent)] text-white shadow-sm' : 'text-[var(--text-muted)] hover:text-[var(--foreground)]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <button 
            onClick={() => setSettingsOpen(true)}
            className="p-2 rounded-lg hover:bg-[var(--highlight-bg)] transition-colors text-[var(--text-muted)]"
          >
            <Settings2 size={20} />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto scroll-smooth p-4 md:p-8 lg:p-12">
        <div className="max-w-6xl mx-auto space-y-12">
          
          {/* Hero Section */}
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16 px-4 relative"
          >
            <div className="absolute inset-0 flex items-center justify-center opacity-30 pointer-events-none">
              <div className="w-64 h-64 bg-[var(--accent)] rounded-full blur-[100px]" />
            </div>
            
            <div className="relative z-10 space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel border border-[var(--highlight-border)] text-sm font-medium mb-4 text-[var(--accent)]">
                <Sparkles size={16} />
                <span>Experience the Quran in a new light</span>
              </div>
              <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
                Read, Listen & <span className="text-[var(--accent)]">Understand</span>
              </h1>
              <p className="text-[var(--text-muted)] max-w-2xl mx-auto text-lg">
                Immerse yourself in a beautiful, distraction-free environment designed for deep reflection and learning.
              </p>

              {/* Search Bar */}
              <div className="max-w-xl mx-auto mt-10 relative group">
                <div className="absolute inset-0 bg-[var(--accent-glow)] blur-xl rounded-2xl group-hover:blur-2xl transition-all duration-500" />
                <div className="relative glass-panel rounded-2xl flex items-center p-2 border border-[var(--highlight-border)] shadow-lg focus-within:border-[var(--accent)] transition-colors">
                  <Search className="text-[var(--text-muted)] ml-3" size={24} />
                  <input 
                    type="text" 
                    placeholder="Search Surah by name or number..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="flex-1 bg-transparent border-none py-3 px-4 text-lg focus:outline-none placeholder:text-[var(--text-muted)]"
                  />
                  {searchQuery && (
                    <button 
                      onClick={() => setSearchQuery('')}
                      className="text-xs text-[var(--text-muted)] hover:text-[var(--foreground)] mr-3 px-2 py-1 rounded bg-[var(--highlight-bg)]"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Surah Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(12)].map((_, i) => (
                <div key={i} className="glass-panel h-32 rounded-2xl animate-pulse p-6 flex flex-col justify-between">
                  <div className="flex justify-between">
                    <div className="w-10 h-10 bg-[var(--highlight-bg)] rounded-xl" />
                    <div className="w-20 h-8 bg-[var(--highlight-bg)] rounded-md" />
                  </div>
                  <div className="w-3/4 h-5 bg-[var(--highlight-bg)] rounded" />
                </div>
              ))}
            </div>
          ) : filteredSurahs.length === 0 ? (
            <div className="text-center py-20 text-[var(--text-muted)]">
              <Search className="mx-auto mb-4 opacity-50" size={48} />
              <h3 className="text-xl font-semibold mb-2">No Surahs Found</h3>
              <p>We couldn't find any Surah matching "{searchQuery}"</p>
            </div>
          ) : (
            <motion.div 
              variants={container}
              initial="hidden"
              animate="show"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            >
              {filteredSurahs.map((surah) => (
                <motion.button
                  key={surah.number}
                  variants={item}
                  onClick={() => setActiveSurah(surah.number)}
                  className="group glass-panel p-6 rounded-2xl text-left hover:border-[var(--accent)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-300 relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--accent)] opacity-[0.03] rounded-bl-full group-hover:scale-110 transition-transform duration-500" />
                  
                  <div className="flex justify-between items-start mb-6 relative z-10">
                    <div className="w-12 h-12 rounded-xl bg-[var(--highlight-bg)] text-[var(--accent)] flex items-center justify-center font-bold text-lg border border-[var(--highlight-border)] group-hover:scale-110 transition-transform duration-300 shadow-sm">
                      {surah.number}
                    </div>
                    <div className="text-2xl font-bold font-['Amiri'] text-[var(--accent)] opacity-80 group-hover:opacity-100 transition-opacity">
                      {surah.name.replace('سُورَةُ ', '')}
                    </div>
                  </div>
                  
                  <div className="relative z-10">
                    <h3 className="font-bold text-lg mb-1 group-hover:text-[var(--accent)] transition-colors">
                      {surah.englishName}
                    </h3>
                    <p className="text-sm text-[var(--text-muted)] mb-4">
                      {surah.englishNameTranslation}
                    </p>
                    
                    <div className="flex items-center gap-3 text-xs font-medium text-[var(--text-muted)]">
                      <span className="bg-[var(--highlight-bg)] px-2.5 py-1 rounded-md text-[var(--foreground)]">
                        {surah.revelationType === 'Meccan' ? 'Makki' : 'Madani'}
                      </span>
                      <span className="bg-[var(--background)] border border-[var(--panel-border)] px-2.5 py-1 rounded-md">
                        {surah.numberOfAyahs} Ayahs
                      </span>
                    </div>
                  </div>
                </motion.button>
              ))}
            </motion.div>
          )}
        </div>
      </main>
    </div>
  )
}
