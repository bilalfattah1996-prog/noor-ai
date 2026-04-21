'use client'

import React, { useEffect, useRef, useState } from 'react'
import { useAppStore } from '@/store/useAppStore'
import { Play, Pause, SkipBack, SkipForward, Volume2, Repeat, Shuffle, X } from 'lucide-react'

export default function AudioPlayer() {
  const { 
    currentAudioUrl, 
    setCurrentAudioUrl, 
    isPlaying, 
    setIsPlaying, 
    activeAyah, 
    setActiveAyah,
    activeSurah 
  } = useAppStore()
  
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [progress, setProgress] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(1)
  const [isRepeat, setIsRepeat] = useState(false)

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => console.error("Playback failed", e))
      } else {
        audioRef.current.pause()
      }
    }
  }, [isPlaying, currentAudioUrl])

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime
      const total = audioRef.current.duration
      if (!isNaN(total)) {
        setProgress((current / total) * 100)
      }
    }
  }

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration)
      audioRef.current.volume = volume
    }
  }

  const playNextAyah = () => {
    if (activeAyah && activeAyah < 6236) {
      const nextAyah = activeAyah + 1
      setActiveAyah(nextAyah)
      setCurrentAudioUrl(`https://cdn.islamic.network/quran/audio/128/ar.alafasy/${nextAyah}.mp3`)
      setIsPlaying(true)
    }
  }

  const playPrevAyah = () => {
    if (activeAyah && activeAyah > 1) {
      const prevAyah = activeAyah - 1
      setActiveAyah(prevAyah)
      setCurrentAudioUrl(`https://cdn.islamic.network/quran/audio/128/ar.alafasy/${prevAyah}.mp3`)
      setIsPlaying(true)
    }
  }

  const handleEnded = () => {
    if (isRepeat && audioRef.current) {
      audioRef.current.currentTime = 0
      audioRef.current.play()
    } else {
      playNextAyah()
    }
  }

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (audioRef.current && duration) {
      const rect = e.currentTarget.getBoundingClientRect()
      const x = e.clientX - rect.left
      const percentage = x / rect.width
      const newTime = percentage * duration
      audioRef.current.currentTime = newTime
      setProgress(percentage * 100)
    }
  }

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value)
    setVolume(newVolume)
    if (audioRef.current) audioRef.current.volume = newVolume
  }

  const formatTime = (time: number) => {
    if (isNaN(time)) return '0:00'
    const mins = Math.floor(time / 60)
    const secs = Math.floor(time % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  if (!currentAudioUrl) return null

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 animate-in slide-in-from-bottom duration-500">
      <div className="glass-panel border-t border-[var(--panel-border)] p-4 md:px-8 flex flex-col md:flex-row items-center justify-between gap-4 shadow-[0_-10px_40px_rgba(0,0,0,0.2)]">
        <audio 
          ref={audioRef} 
          src={currentAudioUrl} 
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={handleEnded}
        />
        
        {/* Info Area */}
        <div className="flex items-center gap-4 w-full md:w-1/4">
          <div className="w-12 h-12 rounded-2xl bg-[var(--accent)]/10 flex items-center justify-center text-[var(--accent)] shrink-0 border border-[var(--accent)]/20 shadow-inner">
            <Volume2 size={20} />
          </div>
          <div className="overflow-hidden">
            <div className="text-sm font-bold truncate">Surah {activeSurah}</div>
            <div className="text-xs text-[var(--text-muted)] truncate">Ayah {activeAyah} • Mishary Rashid Alafasy</div>
          </div>
          <button 
            onClick={() => {
              setCurrentAudioUrl(null)
              setIsPlaying(false)
            }}
            className="md:hidden p-2 text-[var(--text-muted)] ml-auto"
          >
            <X size={20} />
          </button>
        </div>

        {/* Controls */}
        <div className="flex flex-col items-center gap-2 flex-1 w-full max-w-xl">
          <div className="flex items-center gap-6">
            <button className="text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"><Shuffle size={18} /></button>
            <button 
              onClick={playPrevAyah}
              className="text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
            >
              <SkipBack size={22} fill="currentColor" />
            </button>
            <button 
              onClick={() => setIsPlaying(!isPlaying)}
              className="w-12 h-12 flex items-center justify-center bg-[var(--accent)] text-white rounded-full shadow-lg shadow-emerald-500/30 hover:scale-105 active:scale-95 transition-all"
            >
              {isPlaying ? <Pause size={24} fill="white" /> : <Play size={24} fill="white" className="ml-1" />}
            </button>
            <button 
              onClick={playNextAyah}
              className="text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
            >
              <SkipForward size={22} fill="currentColor" />
            </button>
            <button 
              onClick={() => setIsRepeat(!isRepeat)}
              className={`transition-colors ${isRepeat ? 'text-[var(--accent)]' : 'text-[var(--text-muted)] hover:text-[var(--accent)]'}`}
            >
              <Repeat size={18} />
            </button>
          </div>
          
          <div className="flex items-center gap-3 w-full">
            <span className="text-[10px] font-medium text-[var(--text-muted)] w-8 text-right">
              {formatTime(audioRef.current?.currentTime || 0)}
            </span>
            <div 
              onClick={handleSeek}
              className="flex-1 h-1.5 bg-[var(--background)] rounded-full overflow-hidden border border-[var(--panel-border)] group cursor-pointer relative"
            >
              <div 
                className="absolute top-0 left-0 h-full bg-[var(--accent)] transition-all"
                style={{ width: `${progress}%` }}
              />
              <div 
                className="absolute top-1/2 -translate-y-1/2 h-3 w-3 bg-white border-2 border-[var(--accent)] rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"
                style={{ left: `calc(${progress}% - 6px)` }}
              />
            </div>
            <span className="text-[10px] font-medium text-[var(--text-muted)] w-8">
              {formatTime(duration)}
            </span>
          </div>
        </div>

        {/* Extra Controls (Desktop) */}
        <div className="hidden md:flex items-center justify-end gap-4 w-1/4">
          <div className="flex items-center gap-2">
            <button className="p-2 text-[var(--text-muted)] hover:text-[var(--foreground)]">
              {volume === 0 ? <Volume2 size={20} className="opacity-50" /> : <Volume2 size={20} />}
            </button>
            <input 
              type="range" 
              min="0" 
              max="1" 
              step="0.01" 
              value={volume}
              onChange={handleVolumeChange}
              className="w-24 h-1 bg-[var(--highlight-bg)] rounded-full appearance-none cursor-pointer accent-[var(--accent)]"
            />
          </div>
          <button 
            onClick={() => {
              setCurrentAudioUrl(null)
              setIsPlaying(false)
            }}
            className="p-2 text-[var(--text-muted)] hover:text-red-500 transition-colors"
          >
            <X size={20} />
          </button>
        </div>
      </div>
    </div>
  )
}
