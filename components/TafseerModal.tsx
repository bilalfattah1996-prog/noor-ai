'use client'

import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Book, ChevronLeft, ChevronRight, Share2, Copy, Globe, Search } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'

const TAFSEER_EDITIONS = [
  { slug: 'en-al-jalalayn', name: 'Al-Jalalayn', author: 'Jalal ad-Din', lang: 'English' },
  { slug: 'en-tafisr-ibn-kathir', name: 'Ibn Kathir', author: 'Hafiz Ibn Kathir', lang: 'English' },
  { slug: 'ar-tafsir-ibn-kathir', name: 'تفسير ابن كثير', author: 'ابن كثير', lang: 'Arabic' },
  { slug: 'ur-tafsir-bayan-ul-quran', name: 'Bayan ul Quran', author: 'Dr. Israr Ahmad', lang: 'Urdu' },
  { slug: 'ur-tafseer-ibn-e-kaseer', name: 'تفسير ابن كثير', author: 'ابن كثير', lang: 'Urdu' },
  { slug: 'ar-tafseer-al-saddi', name: 'تفسير السعدي', author: 'السعدي', lang: 'Arabic' },
  { slug: 'bn-tafisr-fathul-majid', name: 'Fathul Majid', author: 'AbdulRahman Al-Alshaikh', lang: 'Bengali' },
]

export default function TafseerModal() {
  const { 
    tafseerAyah, 
    setTafseerAyah, 
    activeSurah, 
    selectedTafseerEdition, 
    setSelectedTafseerEdition 
  } = useAppStore()
  
  const [content, setContent] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  const activeEdition = TAFSEER_EDITIONS.find(e => e.slug === selectedTafseerEdition) || TAFSEER_EDITIONS[0]

  useEffect(() => {
    if (tafseerAyah && activeSurah) {
      fetchTafseer()
    }
  }, [tafseerAyah, activeSurah, selectedTafseerEdition])

  const fetchTafseer = async () => {
    setLoading(true)
    setError(null)
    try {
      // Using spa5k API via JSDelivr
      const response = await fetch(`https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir/${selectedTafseerEdition}/${activeSurah}/${tafseerAyah}.json`)
      const data = await response.json()
      if (data.text) {
        setContent(data.text)
      } else {
        setError('Tafseer content not available for this selection.')
      }
    } catch (err) {
      setError('Failed to fetch Tafseer. Please try another edition.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (!tafseerAyah) return null

  const filteredEditions = TAFSEER_EDITIONS.filter(e => 
    e.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    e.lang.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 40 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 40 }}
          className="glass-panel w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col md:flex-row shadow-2xl border border-[var(--panel-border)] rounded-3xl"
        >
          {/* Sidebar - Edition Selector */}
          <div className="w-full md:w-80 border-r border-[var(--panel-border)] flex flex-col bg-[var(--panel-bg)]/50">
            <div className="p-6 border-b border-[var(--panel-border)]">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                <Globe size={18} className="text-[var(--accent)]" />
                Select Edition
              </h3>
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                <input 
                  type="text"
                  placeholder="Search editions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[var(--background)] border border-[var(--panel-border)] rounded-xl py-2 pl-9 pr-4 text-xs focus:outline-none focus:border-[var(--accent)] transition-colors"
                />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
              <div className="space-y-1">
                {filteredEditions.map((ed) => (
                  <button
                    key={ed.slug}
                    onClick={() => setSelectedTafseerEdition(ed.slug)}
                    className={`w-full text-left p-3 rounded-xl transition-all duration-200 ${
                      selectedTafseerEdition === ed.slug 
                        ? 'bg-[var(--accent)] text-white shadow-lg shadow-emerald-500/20' 
                        : 'hover:bg-[var(--highlight-bg)] text-[var(--text-muted)] hover:text-[var(--foreground)]'
                    }`}
                  >
                    <div className="text-xs font-bold">{ed.name}</div>
                    <div className={`text-[10px] opacity-80 ${selectedTafseerEdition === ed.slug ? 'text-white' : 'text-[var(--text-muted)]'}`}>
                      {ed.lang} • {ed.author}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex-1 flex flex-col min-w-0">
            {/* Header */}
            <div className="p-6 border-b border-[var(--panel-border)] flex items-center justify-between bg-[var(--panel-bg)]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[var(--accent)]/10 flex items-center justify-center text-[var(--accent)] shrink-0">
                  <Book size={20} />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-lg leading-tight truncate">Surah {activeSurah}, Ayah {tafseerAyah}</h3>
                  <p className="text-xs text-[var(--text-muted)] truncate">{activeEdition.name} ({activeEdition.lang})</p>
                </div>
              </div>
              <button 
                onClick={() => setTafseerAyah(null)}
                className="p-2 rounded-xl hover:bg-[var(--highlight-bg)] transition-colors shrink-0"
              >
                <X size={20} />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-[var(--background)]/30">
              {loading ? (
                <div className="space-y-6 animate-pulse">
                  <div className="h-4 bg-[var(--highlight-bg)] rounded w-3/4" />
                  <div className="h-4 bg-[var(--highlight-bg)] rounded w-full" />
                  <div className="h-4 bg-[var(--highlight-bg)] rounded w-5/6" />
                  <div className="h-4 bg-[var(--highlight-bg)] rounded w-full" />
                  <div className="h-4 bg-[var(--highlight-bg)] rounded w-2/3" />
                  <div className="h-4 bg-[var(--highlight-bg)] rounded w-3/4" />
                </div>
              ) : error ? (
                <div className="text-center py-20 flex flex-col items-center gap-4">
                  <div className="p-4 rounded-full bg-red-500/10 text-red-500">
                    <X size={32} />
                  </div>
                  <p className="text-red-500 font-medium max-w-xs mx-auto">{error}</p>
                  <button 
                    onClick={fetchTafseer}
                    className="text-xs font-bold uppercase tracking-widest text-[var(--accent)] hover:underline"
                  >
                    Retry Fetching
                  </button>
                </div>
              ) : (
                <div className={`prose prose-sm max-w-none ${activeEdition.lang === 'Arabic' || activeEdition.lang === 'Urdu' ? 'text-right rtl' : 'text-left'}`}>
                  <div 
                    className={`text-[var(--foreground)] leading-loose text-lg font-light ${
                      activeEdition.lang === 'Arabic' ? 'ar-text text-3xl' : activeEdition.lang === 'Urdu' ? 'ur-text text-2xl' : ''
                    }`}
                    dangerouslySetInnerHTML={{ __html: content || '' }}
                  />
                </div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="p-4 border-t border-[var(--panel-border)] flex items-center justify-between bg-[var(--panel-bg)]">
              <div className="flex items-center gap-2">
                 <button className="p-2 rounded-lg hover:bg-[var(--highlight-bg)] text-[var(--text-muted)] transition-colors" title="Copy">
                   <Copy size={18} />
                 </button>
                 <button className="p-2 rounded-lg hover:bg-[var(--highlight-bg)] text-[var(--text-muted)] transition-colors" title="Share">
                   <Share2 size={18} />
                 </button>
              </div>
              <div className="flex items-center gap-4">
                <button 
                  disabled={tafseerAyah <= 1}
                  onClick={() => setTafseerAyah(tafseerAyah - 1)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-[var(--text-muted)] hover:bg-[var(--highlight-bg)] hover:text-[var(--accent)] disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  <ChevronLeft size={18} /> Previous
                </button>
                <button 
                  onClick={() => setTafseerAyah(tafseerAyah + 1)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-[var(--text-muted)] hover:bg-[var(--highlight-bg)] hover:text-[var(--accent)] transition-all"
                >
                  Next <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
