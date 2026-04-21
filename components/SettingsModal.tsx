'use client'

import React from 'react'
import { useAppStore } from '@/store/useAppStore'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Type, Languages, Music, Eye, EyeOff } from 'lucide-react'

export default function SettingsModal() {
  const { 
    isSettingsOpen, 
    setSettingsOpen, 
    fontSize, 
    setFontSize, 
    showTranslations, 
    setShowTranslations,
    theme,
    setTheme
  } = useAppStore()

  if (!isSettingsOpen) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setSettingsOpen(false)}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />
        
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-md glass-panel border border-[var(--panel-border)] rounded-[2.5rem] shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="p-6 border-b border-[var(--panel-border)] flex items-center justify-between bg-[var(--highlight-bg)]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[var(--accent)]/10 flex items-center justify-center text-[var(--accent)]">
                <Music size={20} />
              </div>
              <h2 className="text-xl font-bold tracking-tight">Display Settings</h2>
            </div>
            <button 
              onClick={() => setSettingsOpen(false)}
              className="p-2 rounded-full hover:bg-[var(--panel-border)] text-[var(--text-muted)] transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* Content */}
          <div className="p-8 space-y-8">
            {/* Theme Selection */}
            <div className="space-y-4">
              <div className="text-xs font-black uppercase tracking-widest text-[var(--text-muted)] flex items-center gap-2">
                 Theme Mode
              </div>
              <div className="grid grid-cols-3 gap-3">
                {(['light', 'dark', 'sepia'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTheme(t)}
                    className={`py-3 rounded-2xl text-xs font-bold capitalize transition-all border ${
                      theme === t 
                        ? 'bg-[var(--accent)] text-white border-[var(--accent)] shadow-lg shadow-emerald-500/20' 
                        : 'bg-[var(--background)] text-[var(--text-muted)] border-[var(--panel-border)] hover:border-[var(--accent)]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Font Size */}
            <div className="space-y-4">
              <div className="text-xs font-black uppercase tracking-widest text-[var(--text-muted)] flex items-center gap-2">
                <Type size={14} /> Arabic Font Size
              </div>
              <div className="flex items-center gap-4">
                <input 
                  type="range" 
                  min="24" 
                  max="64" 
                  step="2" 
                  value={fontSize}
                  onChange={(e) => setFontSize(parseInt(e.target.value))}
                  className="flex-1 h-1.5 bg-[var(--highlight-bg)] rounded-full appearance-none cursor-pointer accent-[var(--accent)]"
                />
                <span className="text-sm font-mono font-bold text-[var(--accent)] w-10">{fontSize}px</span>
              </div>
            </div>

            {/* Translation Toggle */}
            <div className="flex items-center justify-between p-4 bg-[var(--highlight-bg)] rounded-3xl border border-[var(--panel-border)]">
              <div className="flex items-center gap-3">
                <div className="text-[var(--accent)]">
                  {showTranslations ? <Eye size={18} /> : <EyeOff size={18} />}
                </div>
                <div>
                  <div className="text-xs font-bold">Show Translations</div>
                  <div className="text-[10px] text-[var(--text-muted)]">English & Urdu meanings</div>
                </div>
              </div>
              <button 
                onClick={() => setShowTranslations(!showTranslations)}
                className={`w-12 h-6 rounded-full transition-all relative ${showTranslations ? 'bg-[var(--accent)]' : 'bg-[var(--panel-border)]'}`}
              >
                <motion.div 
                  animate={{ x: showTranslations ? 26 : 4 }}
                  className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-md"
                />
              </button>
            </div>
          </div>

          {/* Footer */}
          <div className="p-6 bg-[var(--highlight-bg)] border-t border-[var(--panel-border)]">
             <button 
               onClick={() => setSettingsOpen(false)}
               className="w-full py-4 bg-[var(--foreground)] text-[var(--background)] rounded-2xl font-bold text-sm hover:opacity-90 transition-opacity"
             >
               Done
             </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
