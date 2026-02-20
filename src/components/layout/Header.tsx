import { useRepoStore } from '../../store/repoStore'
import { useCommitStore } from '../../store/commitStore'
import { useDiffStore } from '../../store/diffStore'

export default function Header() {
  const { metadata, connection, disconnect } = useRepoStore()
  const { commits, selectedIndex } = useCommitStore()
  const diff = useDiffStore(s => s.diff)

  const selected = commits[selectedIndex]
  const totalAdd = diff?.files.reduce((s, f) => s + f.additions, 0) ?? 0
  const totalDel = diff?.files.reduce((s, f) => s + f.deletions, 0) ?? 0

  return (
    <header className="h-12 border-b border-gray-800 bg-gray-900 flex items-center px-4 gap-3 shrink-0">
      <span className="font-bold text-sm tracking-wider text-gray-400">COMMIVIEWER</span>
      {metadata && (
        <>
          <div className="w-px h-5 bg-gray-800" />
          <span className="text-sm text-gray-300">{metadata.repoName}</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-800 text-gray-500 uppercase">
            {connection?.mode === 'local' ? 'local' : 'github'}
          </span>
          <span className="text-xs text-gray-600 font-mono">{metadata.defaultBranch}</span>

          {selected && diff && (
            <>
              <div className="w-px h-5 bg-gray-800" />
              <span className="text-xs text-gray-500">
                {diff.files.length} file{diff.files.length !== 1 ? 's' : ''}
              </span>
              {totalAdd > 0 && <span className="text-xs text-green-500 font-mono">+{totalAdd}</span>}
              {totalDel > 0 && <span className="text-xs text-red-500 font-mono">-{totalDel}</span>}
            </>
          )}

          <button
            onClick={disconnect}
            className="ml-auto text-xs text-gray-600 hover:text-gray-300 transition-colors"
          >
            disconnect
          </button>
        </>
      )}
    </header>
  )
}
