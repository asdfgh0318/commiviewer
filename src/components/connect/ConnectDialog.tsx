import { useState } from 'react'
import { useRepoStore } from '../../store/repoStore'

export default function ConnectDialog() {
  const { connect, connecting, error } = useRepoStore()
  const [mode, setMode] = useState<'local' | 'github'>('local')
  const [path, setPath] = useState('')
  const [ghInput, setGhInput] = useState('')
  const [token, setToken] = useState('')

  const handleConnect = () => {
    if (mode === 'local') {
      connect({ mode: 'local', path: path.trim() })
    } else {
      const parts = ghInput.trim().split('/')
      const owner = parts[parts.length - 2] || parts[0]
      const repo = parts[parts.length - 1]
      connect({ mode: 'github', owner, repo, token: token || undefined })
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleConnect()
  }

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
      <div className="bg-gray-900 border border-gray-700 rounded-lg p-6 w-[480px] shadow-2xl">
        <h2 className="text-lg font-semibold mb-4">Connect to Repository</h2>

        {/* Mode tabs */}
        <div className="flex gap-1 mb-4 bg-gray-800 rounded p-1">
          <button
            className={`flex-1 py-1.5 text-sm rounded ${mode === 'local' ? 'bg-gray-700 text-white' : 'text-gray-400'}`}
            onClick={() => setMode('local')}
          >
            Local Repository
          </button>
          <button
            className={`flex-1 py-1.5 text-sm rounded ${mode === 'github' ? 'bg-gray-700 text-white' : 'text-gray-400'}`}
            onClick={() => setMode('github')}
          >
            GitHub
          </button>
        </div>

        {mode === 'local' ? (
          <div>
            <label className="text-sm text-gray-400 block mb-1">Repository path</label>
            <input
              type="text"
              value={path}
              onChange={e => setPath(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="/home/user/my-project"
              className="w-full bg-gray-800 border border-gray-600 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
              autoFocus
            />
          </div>
        ) : (
          <div className="space-y-3">
            <div>
              <label className="text-sm text-gray-400 block mb-1">Repository (owner/repo)</label>
              <input
                type="text"
                value={ghInput}
                onChange={e => setGhInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="facebook/react"
                className="w-full bg-gray-800 border border-gray-600 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                autoFocus
              />
            </div>
            <div>
              <label className="text-sm text-gray-400 block mb-1">Token (optional, for private repos)</label>
              <input
                type="password"
                value={token}
                onChange={e => setToken(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="ghp_..."
                className="w-full bg-gray-800 border border-gray-600 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>
        )}

        {error && (
          <p className="text-red-400 text-sm mt-3">{error}</p>
        )}

        <button
          onClick={handleConnect}
          disabled={connecting}
          className="mt-4 w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded py-2 text-sm font-medium"
        >
          {connecting ? 'Connecting...' : 'Connect'}
        </button>
      </div>
    </div>
  )
}
