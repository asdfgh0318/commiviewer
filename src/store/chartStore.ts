import { create } from 'zustand'
import type { FileSizeResult } from '../types'
import { api } from '../utils/api'

interface ChartState {
  fileSizes: FileSizeResult | null
  loading: boolean
  error: string | null
  cache: Map<string, FileSizeResult>
  fetchFileSizes: (sha: string, signal?: AbortSignal) => Promise<void>
  reset: () => void
}

export const useChartStore = create<ChartState>((set, get) => ({
  fileSizes: null,
  loading: false,
  error: null,
  cache: new Map(),

  fetchFileSizes: async (sha, signal) => {
    const cached = get().cache.get(sha)
    if (cached) {
      set({ fileSizes: cached, loading: false, error: null })
      return
    }

    set({ loading: true, error: null })
    try {
      const fileSizes = await api<FileSizeResult>(`/api/commits/${sha}/files`, { signal })
      const cache = new Map(get().cache)
      cache.set(sha, fileSizes)
      if (cache.size > 100) {
        const firstKey = cache.keys().next().value!
        cache.delete(firstKey)
      }
      set({ fileSizes, loading: false, cache })
    } catch (e: any) {
      if (e.name !== 'AbortError') {
        set({ error: e.message, loading: false })
      }
    }
  },

  reset: () => set({ fileSizes: null, loading: false, error: null, cache: new Map() }),
}))
