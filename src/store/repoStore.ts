import { create } from 'zustand'
import type { RepoConnection, RepoMetadata } from '../types'
import { api } from '../utils/api'

interface RepoState {
  connection: RepoConnection | null
  metadata: RepoMetadata | null
  connecting: boolean
  error: string | null
  connect: (conn: RepoConnection) => Promise<void>
  disconnect: () => void
}

export const useRepoStore = create<RepoState>((set) => ({
  connection: null,
  metadata: null,
  connecting: false,
  error: null,

  connect: async (conn) => {
    set({ connecting: true, error: null })
    try {
      const metadata = await api<RepoMetadata>('/api/repo/connect', {
        method: 'POST',
        body: conn,
      })
      set({ connection: conn, metadata, connecting: false })
      localStorage.setItem('commiviewer:connection', JSON.stringify(conn))
    } catch (e: any) {
      set({ error: e.message, connecting: false })
    }
  },

  disconnect: () => {
    set({ connection: null, metadata: null, error: null })
    localStorage.removeItem('commiviewer:connection')
  },
}))
