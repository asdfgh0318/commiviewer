import { create } from 'zustand'
import type { CommitInfo } from '../types'
import { api } from '../utils/api'

interface CommitState {
  commits: CommitInfo[]
  selectedIndex: number
  selectedSha: string | null
  page: number
  hasMore: boolean
  loading: boolean
  error: string | null
  fetchCommits: (page?: number) => Promise<void>
  selectIndex: (index: number) => void
  selectNext: () => void
  selectPrev: () => void
  reset: () => void
}

export const useCommitStore = create<CommitState>((set, get) => ({
  commits: [],
  selectedIndex: 0,
  selectedSha: null,
  page: 1,
  hasMore: true,
  loading: false,
  error: null,

  fetchCommits: async (page?: number) => {
    const state = get()
    const targetPage = page ?? state.page
    if (state.loading) return

    set({ loading: true, error: null })
    try {
      const data = await api<{
        commits: CommitInfo[]
        hasMore: boolean
      }>(`/api/commits?page=${targetPage}&perPage=50`)

      const newCommits = targetPage === 1
        ? data.commits
        : [...state.commits, ...data.commits]

      set({
        commits: newCommits,
        hasMore: data.hasMore,
        page: targetPage + 1,
        loading: false,
        selectedSha: newCommits.length > 0 && state.selectedSha === null
          ? newCommits[0].sha
          : state.selectedSha,
      })
    } catch (e: any) {
      set({ error: e.message, loading: false })
    }
  },

  selectIndex: (index: number) => {
    const { commits } = get()
    if (index >= 0 && index < commits.length) {
      set({ selectedIndex: index, selectedSha: commits[index].sha })
    }
  },

  selectNext: () => {
    const { selectedIndex, commits, hasMore, fetchCommits } = get()
    const next = selectedIndex + 1
    if (next < commits.length) {
      set({ selectedIndex: next, selectedSha: commits[next].sha })
      // Fetch more when near the end
      if (next >= commits.length - 10 && hasMore) {
        fetchCommits()
      }
    }
  },

  selectPrev: () => {
    const { selectedIndex, commits } = get()
    const prev = selectedIndex - 1
    if (prev >= 0) {
      set({ selectedIndex: prev, selectedSha: commits[prev].sha })
    }
  },

  reset: () => {
    set({
      commits: [],
      selectedIndex: 0,
      selectedSha: null,
      page: 1,
      hasMore: true,
      loading: false,
      error: null,
    })
  },
}))
