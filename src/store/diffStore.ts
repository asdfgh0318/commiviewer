import { create } from 'zustand'
import type { DiffResult } from '../types'
import { api } from '../utils/api'

interface DiffState {
  diff: DiffResult | null
  loading: boolean
  error: string | null
  cache: Map<string, DiffResult>
  fetchDiff: (sha: string, signal?: AbortSignal) => Promise<void>
  reset: () => void
}

export const useDiffStore = create<DiffState>((set, get) => ({
  diff: null,
  loading: false,
  error: null,
  cache: new Map(),

  fetchDiff: async (sha, signal) => {
    const cached = get().cache.get(sha)
    if (cached) {
      set({ diff: cached, loading: false, error: null })
      return
    }

    set({ loading: true, error: null })
    try {
      const diff = await api<DiffResult>(`/api/commits/${sha}/diff`, { signal })
      const cache = new Map(get().cache)
      cache.set(sha, diff)
      // Keep cache under 100 entries
      if (cache.size > 100) {
        const firstKey = cache.keys().next().value!
        cache.delete(firstKey)
      }
      set({ diff, loading: false, cache })
    } catch (e: any) {
      if (e.name !== 'AbortError') {
        set({ error: e.message, loading: false })
      }
    }
  },

  reset: () => set({ diff: null, loading: false, error: null, cache: new Map() }),
}))
