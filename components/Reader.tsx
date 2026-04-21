'use client'

import React, { useEffect, useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { Menu, Settings2, Play, Pause, Bookmark, Share2, BookOpen, ArrowLeft, X, Book } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface Ayah {
  number: number
  globalNumber: number
  arabic: string
  urdu: string
  english: string
}

interface SurahInfo {
  name: string
  englishName: string
  englishNameTranslation: string
  numberOfAyahs: number
  revelationType: string
}

export default function Reader() {
  const { 
    activeSurah, 
    setActiveSurah, 
    setSidebarOpen, 
    theme, 
    setTheme,
    setCurrentAudioUrl,
    setIsPlaying,
    setTafseerAyah,
    activeAyah,
    setActiveAyah,
    bookmarks,
    toggleBookmark,
    selectedTafseerEdition,
    setSettingsOpen,
    fontSize,
    showTranslations
  } = useAppStore()
  
  const [ayahs, setAyahs] = useState<Ayah[]>([])
  const [loading, setLoading] = useState(true)
  const [surahInfo, setSurahInfo] = useState<SurahInfo | null>(null)
  const [selectedWord, setSelectedWord] = useState<{
    arabic: string, 
    translation: string,
    root?: string,
    grammar?: string,
    tafseer?: string
  } | null>(null)
  const [fetchingDetails, setFetchingDetails] = useState(false)
  const [currentAyahForPanel, setCurrentAyahForPanel] = useState<number | null>(null)
  const [asbabAlNuzul, setAsbabAlNuzul] = useState<string | null>(null)
  const [repeatCount, setRepeatCount] = useState(1)
  const [isHifzMode, setIsHifzMode] = useState(false)
  const [activeTab, setActiveTab] = useState<'study' | 'history' | 'tafseer'>('study')

  const handlePlayAyah = (ayahNumber: number) => {
    const audioUrl = `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${ayahNumber}.mp3`
    setActiveAyah(ayahNumber)
    setCurrentAudioUrl(audioUrl)
    setIsPlaying(true)
  }

  const handleWordClick = async (surah: number, ayah: number, wordIndex: number, arabic: string) => {
    setFetchingDetails(true)
    setCurrentAyahForPanel(ayah)
    setSelectedWord({ arabic, translation: 'Loading details...' })
    
    try {
      // Fetch word-by-word details with extra fields from Quran.com API
      const wordResponse = await fetch(`https://api.quran.com/api/v4/verses/by_key/${surah}:${ayah}?words=true&word_fields=pos,root_name,lemma_name`)
      const wordData = await wordResponse.json()
      const wordInfo = wordData.verse.words[wordIndex]

      // Fetch Asbab al-Nuzul (Occasions of Revelation)
      const asbabResponse = await fetch(`https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir/en-asbab-al-nuzul-by-al-wahidi/${surah}/${ayah}.json`)
      if (asbabResponse.ok) {
        const asbabData = await asbabResponse.json()
        setAsbabAlNuzul(asbabData.text || "No specific occasion of revelation recorded for this Ayah.")
      } else {
        setAsbabAlNuzul("No specific occasion of revelation recorded for this Ayah.")
      }

      // Fetch Ayah Tafseer
      const tafseerResponse = await fetch(`https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir/${useAppStore.getState().selectedTafseerEdition}/${surah}/${ayah}.json`)
      if (tafseerResponse.ok) {
        const tafseerData = await tafseerResponse.json()
        setSelectedWord({
          arabic: arabic,
          translation: wordInfo?.translation?.text || 'No translation available',
          root: wordInfo?.root_name || 'N/A', 
          grammar: wordInfo?.pos || 'N/A',
          tafseer: tafseerData.text || 'No Tafseer available.'
        })
      } else {
        setSelectedWord({
          arabic: arabic,
          translation: wordInfo?.translation?.text || 'No translation available',
          root: wordInfo?.root_name || 'N/A', 
          grammar: wordInfo?.pos || 'N/A',
          tafseer: 'No Tafseer available for this selection.'
        })
      }
    } catch (err) {
      console.error("Error fetching word details", err)
      setAsbabAlNuzul("Information currently unavailable.")
      setSelectedWord({ 
        arabic, 
        translation: 'Could not load details.',
        tafseer: 'Please try again.'
      })
    } finally {
      setFetchingDetails(false)
    }
  }

  useEffect(() => {
    if (activeAyah) {
      const element = document.getElementById(`ayah-${activeAyah}`)
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }
    }
  }, [activeAyah])

  useEffect(() => {
    const fetchSurah = async () => {
      if (!activeSurah) return
      setLoading(true)
      try {
        const response = await fetch(`https://api.alquran.cloud/v1/surah/${activeSurah}/editions/quran-uthmani,ur.jalandhry,en.asad`)
        const data = await response.json()

        if (data.code === 200) {
          const arabicData = data.data[0]
          const urduData = data.data[1]
          const englishData = data.data[2]

          setSurahInfo({
            name: arabicData.name,
            englishName: arabicData.englishName,
            englishNameTranslation: arabicData.englishNameTranslation,
            numberOfAyahs: arabicData.numberOfAyahs,
            revelationType: arabicData.revelationType
          })

          const combinedAyahs = arabicData.ayahs.map((ayah: any, index: number) => ({
            number: ayah.numberInSurah,
            globalNumber: ayah.number,
            arabic: ayah.text,
            urdu: urduData.ayahs[index].text,
            english: englishData.ayahs[index].text
          }))
          
          setAyahs(combinedAyahs)
        }
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    fetchSurah()
  }, [activeSurah])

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
          <button 
            onClick={() => setActiveSurah(null)}
            className="p-2 rounded-lg hover:bg-[var(--highlight-bg)] hover:text-[var(--accent)] transition-colors text-[var(--text-muted)]"
            title="Back to Index"
          >
            <ArrowLeft size={24} />
          </button>
          
          {surahInfo ? (
            <div>
              <h2 className="font-bold text-lg leading-tight">{surahInfo.englishName}</h2>
              <div className="text-xs text-[var(--text-muted)] flex items-center gap-2">
                <span>{surahInfo.englishNameTranslation}</span>
                <span>•</span>
                <span className="font-['Amiri'] text-sm text-[var(--accent)]">{surahInfo.name}</span>
              </div>
            </div>
          ) : (
            <div className="h-10 w-48 bg-[var(--highlight-bg)] rounded animate-pulse" />
          )}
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

      {/* Main Reading Area */}
      <main className="flex-1 overflow-y-auto scroll-smooth p-4 md:p-8 lg:p-12 pb-32">
        <div className="max-w-4xl mx-auto space-y-12">
          
          {/* Surah Header / Bismillah */}
          {surahInfo && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-12 border-b border-[var(--panel-border)]"
            >
              <h1 className="ar-text text-5xl md:text-6xl text-[var(--accent)] mb-6 drop-shadow-sm">
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </h1>
            </motion.div>
          )}

          {loading ? (
            <div className="space-y-12 py-10">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse space-y-4">
                  <div className="h-12 bg-[var(--highlight-bg)] rounded w-3/4 ml-auto" />
                  <div className="h-4 bg-[var(--highlight-bg)] rounded w-full" />
                  <div className="h-4 bg-[var(--highlight-bg)] rounded w-5/6" />
                </div>
              ))}
            </div>
          ) : (
            ayahs.map((ayah, index) => (
              <motion.div
                key={ayah.number}
                id={`ayah-${ayah.globalNumber}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(index * 0.05, 0.5) }}
                className="group relative"
              >
                {/* Action Bar (Visible on Hover) */}
                <div className="absolute -top-4 -right-4 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-[var(--panel-bg)] border border-[var(--panel-border)] p-1.5 rounded-xl shadow-lg z-10">
                  <button 
                    onClick={() => handlePlayAyah(ayah.globalNumber)}
                    className="p-2 hover:bg-[var(--highlight-bg)] hover:text-[var(--accent)] rounded-lg transition-colors" 
                    title="Play"
                  >
                    <Play size={16} />
                  </button>
                  <button 
                    onClick={() => toggleBookmark(ayah.globalNumber)}
                    className={`p-2 hover:bg-[var(--highlight-bg)] transition-colors rounded-lg ${
                      bookmarks.includes(ayah.globalNumber) ? 'text-[var(--accent)]' : 'hover:text-[var(--accent)]'
                    }`} 
                    title="Bookmark"
                  >
                    <Bookmark size={16} fill={bookmarks.includes(ayah.globalNumber) ? "currentColor" : "none"} />
                  </button>
                  <button 
                    onClick={() => setTafseerAyah(ayah.number)}
                    className="p-2 hover:bg-[var(--highlight-bg)] hover:text-[var(--accent)] rounded-lg transition-colors" 
                    title="Tafsir"
                  >
                    <BookOpen size={16} />
                  </button>
                  <button className="p-2 hover:bg-[var(--highlight-bg)] hover:text-[var(--accent)] rounded-lg transition-colors" title="Share">
                    <Share2 size={16} />
                  </button>
                </div>

                <div className={`glass-panel p-6 md:p-8 rounded-2xl transition-all duration-500 ${
                  activeAyah === ayah.globalNumber 
                    ? 'border-[var(--accent)] bg-[var(--accent)]/5 shadow-[0_0_30px_rgba(16,185,129,0.1)]' 
                    : 'hover:border-[var(--highlight-border)]'
                }`}>
                  <div className="flex justify-between items-start mb-8 gap-6">
                    <div className="w-10 h-10 shrink-0 flex items-center justify-center rounded-full bg-[var(--highlight-bg)] text-[var(--accent)] font-semibold border border-[var(--highlight-border)]">
                      {ayah.number}
                    </div>
                    <div 
                      className="ar-text leading-relaxed"
                      style={{ fontSize: `${fontSize}px` }}
                    >
                      {/* Word by word breakdown */}
                      {ayah.arabic.split(' ').map((word, wIdx) => (
                        <span 
                          key={wIdx} 
                          onClick={() => handleWordClick(activeSurah!, ayah.number, wIdx, word)}
                          className="inline-block mx-1 hover:text-[var(--accent)] cursor-pointer transition-colors px-1 rounded hover:bg-[var(--highlight-bg)]"
                        >
                          {word}
                        </span>
                      ))}
                      <span className="inline-block mx-2 text-[var(--text-muted)] font-sans" style={{ fontSize: '0.6em' }}>
                        ۝
                      </span>
                    </div>
                  </div>

                  {showTranslations && (
                    <div className="space-y-6 border-t border-[var(--panel-border)] pt-6 transition-all duration-500">
                      <div className="flex gap-4">
                        <div className="w-8 shrink-0 flex justify-center mt-1">
                          <span className="text-[0.6rem] font-bold tracking-wider text-[var(--accent)] bg-[var(--highlight-bg)] px-1.5 py-0.5 rounded">UR</span>
                        </div>
                        <div className="ur-text text-[var(--foreground)] opacity-90">{ayah.urdu}</div>
                      </div>
                      
                      <div className="flex gap-4">
                        <div className="w-8 shrink-0 flex justify-center mt-0.5">
                          <span className="text-[0.6rem] font-bold tracking-wider text-[var(--text-muted)] bg-[var(--background)] border border-[var(--panel-border)] px-1.5 py-0.5 rounded">EN</span>
                        </div>
                        <div className="text-[var(--text-muted)] font-light leading-relaxed">{ayah.english}</div>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            ))
          )}
        </div>
      </main>

      {/* Ayah Study Hub - Tabbed Interface */}
      <AnimatePresence>
        {selectedWord && (
          <>
            {/* Backdrop Overlay for closing on click outside */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedWord(null)}
              className="fixed inset-0 z-30 bg-black/20 backdrop-blur-[2px]"
            />
            <motion.div 
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 100 }}
              className="fixed right-6 top-24 z-40 w-80 md:w-96 glass-panel border border-[var(--panel-border)] overflow-hidden rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.3)] flex flex-col max-h-[80vh]"
            >
              {/* Header Section */}
              <div className="p-6 pb-4 bg-gradient-to-b from-[var(--highlight-bg)] to-transparent relative">
                <button 
                  onClick={() => setSelectedWord(null)}
                  className="absolute top-6 right-6 p-2 rounded-full hover:bg-[var(--panel-border)] text-[var(--text-muted)] transition-colors z-10"
                >
                  <X size={16} />
                </button>
              <div className="text-center space-y-3">
                <div className="ar-text text-5xl text-[var(--accent)] drop-shadow-md py-2">{selectedWord.arabic}</div>
                <div className="text-sm font-semibold tracking-tight text-[var(--foreground)] opacity-90">{selectedWord.translation}</div>
                <div className="flex justify-center gap-2">
                  <span className="px-2 py-0.5 bg-[var(--accent)]/10 text-[var(--accent)] text-[10px] font-bold rounded-md border border-[var(--accent)]/20 uppercase tracking-widest">{selectedWord.grammar}</span>
                  <span className="px-2 py-0.5 bg-[var(--highlight-bg)] text-[var(--text-muted)] text-[10px] font-bold rounded-md border border-[var(--panel-border)] uppercase tracking-widest">Root: {selectedWord.root}</span>
                </div>
              </div>
            </div>

            {/* Tab Navigation */}
            <div className="px-4 flex items-center justify-around border-b border-[var(--panel-border)] bg-[var(--panel-bg)]/30 backdrop-blur-sm">
              {(['study', 'history', 'tafseer'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`py-4 px-2 text-[10px] font-black uppercase tracking-[0.2em] relative transition-colors ${
                    activeTab === tab ? 'text-[var(--accent)]' : 'text-[var(--text-muted)] hover:text-[var(--foreground)]'
                  }`}
                >
                  {tab}
                  {activeTab === tab && (
                    <motion.div 
                      layoutId="activeTab"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--accent)]"
                    />
                  )}
                </button>
              ))}
            </div>

            {/* Tab Content Area */}
            <div className="flex-1 overflow-y-auto p-6 custom-scrollbar space-y-6">
              {activeTab === 'study' && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-8"
                >
                  {/* Hifz Mode */}
                  <div className="group p-4 bg-[var(--highlight-bg)] rounded-3xl border border-[var(--panel-border)] transition-all hover:border-[var(--accent)]/50">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-[var(--accent)]/10 flex items-center justify-center text-[var(--accent)]">
                          <Settings2 size={16} />
                        </div>
                        <div>
                          <div className="text-xs font-bold uppercase tracking-wider">Hifz Mode</div>
                          <div className="text-[10px] text-[var(--text-muted)]">Test your memory</div>
                        </div>
                      </div>
                      <button 
                        onClick={() => setIsHifzMode(!isHifzMode)}
                        className={`w-12 h-6 rounded-full transition-all relative ${isHifzMode ? 'bg-[var(--accent)]' : 'bg-[var(--panel-border)]'}`}
                      >
                        <motion.div 
                          animate={{ x: isHifzMode ? 26 : 4 }}
                          className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-md"
                        />
                      </button>
                    </div>
                    <p className="text-[10px] text-[var(--text-muted)] leading-relaxed italic">
                      Activating this will blur translations in the reader so you can focus on the Arabic text.
                    </p>
                  </div>

                  {/* Recitation Tools */}
                  <div className="space-y-4">
                    <div className="text-[10px] font-black uppercase tracking-widest text-[var(--text-muted)] flex items-center gap-2">
                      <Play size={12} className="text-[var(--accent)]" /> Recitation Loop
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {[1, 3, 5, '∞'].map((count) => (
                        <button
                          key={count}
                          onClick={() => setRepeatCount(count === '∞' ? 999 : count as number)}
                          className={`py-3 rounded-2xl text-xs font-bold transition-all border ${
                            (repeatCount === count || (count === '∞' && repeatCount === 999))
                              ? 'bg-[var(--accent)] text-white border-[var(--accent)] shadow-lg shadow-emerald-500/30 scale-105' 
                              : 'bg-[var(--background)] text-[var(--text-muted)] border-[var(--panel-border)] hover:bg-[var(--highlight-bg)]'
                          }`}
                        >
                          {count}x
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Thematic Tags */}
                  <div className="space-y-4">
                    <div className="text-[10px] font-black uppercase tracking-widest text-[var(--text-muted)]">Key Themes</div>
                    <div className="flex flex-wrap gap-2">
                      {['Guidance', 'Oneness', 'Justice'].map(tag => (
                        <span key={tag} className="px-4 py-2 bg-[var(--highlight-bg)] border border-[var(--panel-border)] rounded-2xl text-[10px] font-bold text-[var(--text-muted)] hover:text-[var(--accent)] hover:border-[var(--accent)] cursor-pointer transition-all">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'history' && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500">
                      <BookOpen size={16} />
                    </div>
                    <h4 className="text-xs font-bold uppercase tracking-wider">Occasion of Revelation</h4>
                  </div>
                  <div className="text-sm leading-[1.8] text-[var(--foreground)] opacity-80 text-left whitespace-pre-wrap font-light p-1">
                    {fetchingDetails ? (
                      <div className="space-y-3 animate-pulse">
                        <div className="h-3 bg-[var(--highlight-bg)] rounded w-full" />
                        <div className="h-3 bg-[var(--highlight-bg)] rounded w-5/6" />
                        <div className="h-3 bg-[var(--highlight-bg)] rounded w-4/5" />
                      </div>
                    ) : asbabAlNuzul}
                  </div>
                </motion.div>
              )}

              {activeTab === 'tafseer' && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold uppercase tracking-wider">Ayah Tafseer</h4>
                    <button 
                      onClick={() => setTafseerAyah(currentAyahForPanel)}
                      className="text-[10px] font-bold text-[var(--accent)] hover:underline"
                    >
                      Change Edition
                    </button>
                  </div>
                  <div className="text-sm leading-[1.8] text-[var(--foreground)] opacity-90 text-left italic bg-[var(--highlight-bg)] p-6 rounded-[2rem] border border-[var(--panel-border)]">
                    "{selectedWord.tafseer}"
                  </div>
                </motion.div>
              )}
            </div>

            {/* Footer Actions */}
            <div className="p-6 bg-[var(--panel-bg)]/50 border-t border-[var(--panel-border)] grid grid-cols-2 gap-3">
              <button 
                onClick={() => {
                  const text = `${selectedWord.arabic}\n${selectedWord.translation}\nShared via Noor AI`;
                  if (navigator.share) {
                    navigator.share({ title: 'Quranic Wisdom', text }).catch(() => {});
                  } else {
                    navigator.clipboard.writeText(text);
                    alert('Copied to clipboard!');
                  }
                }}
                className="flex items-center justify-center gap-2 py-3 bg-[var(--accent)] text-white rounded-2xl font-bold text-xs shadow-lg shadow-emerald-500/20 hover:scale-[1.02] active:scale-95 transition-all"
              >
                <Share2 size={14} /> Share
              </button>
              <button 
                onClick={() => toggleBookmark(currentAyahForPanel!)}
                className={`flex items-center justify-center gap-2 py-3 rounded-2xl border font-bold text-xs transition-all ${
                  bookmarks.includes(currentAyahForPanel!)
                    ? 'bg-[var(--accent)]/10 border-[var(--accent)] text-[var(--accent)]'
                    : 'bg-[var(--highlight-bg)] text-[var(--text-muted)] border-[var(--panel-border)] hover:text-[var(--foreground)] hover:border-[var(--accent)]'
                }`}
              >
                <Bookmark size={14} fill={bookmarks.includes(currentAyahForPanel!) ? "currentColor" : "none"} /> 
                {bookmarks.includes(currentAyahForPanel!) ? 'Bookmarked' : 'Bookmark'}
              </button>
            </div>
          </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
