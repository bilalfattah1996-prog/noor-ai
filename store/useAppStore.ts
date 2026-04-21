import { create } from 'zustand'

type Theme = 'light' | 'dark' | 'sepia'

interface AppState {
  theme: Theme
  setTheme: (theme: Theme) => void
  activeSurah: number | null
  setActiveSurah: (surah: number | null) => void
  isSidebarOpen: boolean
  toggleSidebar: () => void
  setSidebarOpen: (isOpen: boolean) => void
  activeAyah: number | null
  setActiveAyah: (ayah: number | null) => void
  isSettingsOpen: boolean
  setSettingsOpen: (open: boolean) => void
  fontSize: number
  setFontSize: (size: number) => void
  showTranslations: boolean
  setShowTranslations: (show: boolean) => void
  isPlaying: boolean
  setIsPlaying: (isPlaying: boolean) => void
  currentAudioUrl: string | null
  setCurrentAudioUrl: (url: string | null) => void
  tafseerAyah: number | null
  setTafseerAyah: (ayah: number | null) => void
  bookmarks: number[]
  toggleBookmark: (ayahNumber: number) => void
  selectedTafseerEdition: string
  setSelectedTafseerEdition: (slug: string) => void
}

export const useAppStore = create<AppState>((set) => ({
  theme: 'dark',
  setTheme: (theme) => set({ theme }),
  activeSurah: null,
  setActiveSurah: (activeSurah) => set({ activeSurah, activeAyah: null }),
  isSidebarOpen: false,
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  setSidebarOpen: (isOpen) => set({ isSidebarOpen: isOpen }),
  activeAyah: null,
  setActiveAyah: (activeAyah) => set({ activeAyah }),
  isSettingsOpen: false,
  setSettingsOpen: (isSettingsOpen) => set({ isSettingsOpen }),
  fontSize: 18,
  setFontSize: (fontSize) => set({ fontSize }),
  showTranslations: true,
  setShowTranslations: (showTranslations) => set({ showTranslations }),
  isPlaying: false,
  setIsPlaying: (isPlaying) => set({ isPlaying }),
  currentAudioUrl: null,
  setCurrentAudioUrl: (currentAudioUrl) => set({ currentAudioUrl }),
  tafseerAyah: null,
  setTafseerAyah: (tafseerAyah) => set({ tafseerAyah }),
  bookmarks: [],
  toggleBookmark: (ayahNumber) => set((state) => ({
    bookmarks: state.bookmarks.includes(ayahNumber)
      ? state.bookmarks.filter(id => id !== ayahNumber)
      : [...state.bookmarks, ayahNumber]
  })),
  selectedTafseerEdition: 'en-al-jalalayn',
  setSelectedTafseerEdition: (selectedTafseerEdition) => set({ selectedTafseerEdition }),
}))
