import { useEffect, useRef } from 'react'
import { useChartStore } from '../../store/chartStore'
import { useCommitStore } from '../../store/commitStore'
import type { FileSizeEntry } from '../../types'

export default function FileSizeChart() {
  const { fileSizes, loading, fetchFileSizes } = useChartStore()
  const selectedSha = useCommitStore(s => s.selectedSha)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    if (!selectedSha) return
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller
    fetchFileSizes(selectedSha, controller.signal)
    return () => controller.abort()
  }, [selectedSha, fetchFileSizes])

  const handleFileClick = (path: string) => {
    const id = `diff-file-${path.replace(/[^a-zA-Z0-9]/g, '-')}`
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  if (!selectedSha) {
    return (
      <div className="flex items-center justify-center h-full text-gray-600 text-xs">
        Select a commit
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full text-gray-600 text-xs">
        Loading...
      </div>
    )
  }

  if (!fileSizes?.files.length) {
    return (
      <div className="flex items-center justify-center h-full text-gray-600 text-xs">
        No file changes
      </div>
    )
  }

  const maxChange = Math.max(...fileSizes.files.map(f => f.additions + f.deletions), 1)

  return (
    <div className="h-full overflow-y-auto">
      <div className="px-3 py-2 border-b border-gray-800">
        <div className="text-xs text-gray-500 font-medium">Changes</div>
        <div className="text-xs text-gray-600 mt-0.5">
          {fileSizes.files.length} file{fileSizes.files.length !== 1 ? 's' : ''}
        </div>
      </div>
      <div className="py-1">
        {fileSizes.files.map(file => (
          <FileStatRow
            key={file.path}
            file={file}
            maxChange={maxChange}
            onClick={() => handleFileClick(file.path)}
          />
        ))}
      </div>
    </div>
  )
}

function FileStatRow({ file, maxChange, onClick }: {
  file: FileSizeEntry
  maxChange: number
  onClick: () => void
}) {
  const total = file.additions + file.deletions
  const barWidth = Math.max(4, (total / maxChange) * 100)
  const addPct = total > 0 ? (file.additions / total) * 100 : 0
  const delPct = total > 0 ? (file.deletions / total) * 100 : 0

  const fileName = file.path.split('/').pop() || file.path
  const dir = file.path.includes('/')
    ? file.path.slice(0, file.path.lastIndexOf('/'))
    : ''

  return (
    <div
      className="px-3 py-1.5 hover:bg-gray-800/50 cursor-pointer group"
      onClick={onClick}
    >
      {/* File name */}
      <div className="flex items-center gap-1.5 mb-1">
        <span className={`text-[10px] px-1 rounded ${
          file.status === 'added' ? 'bg-green-900/50 text-green-400' :
          file.status === 'deleted' ? 'bg-red-900/50 text-red-400' :
          'bg-yellow-900/50 text-yellow-400'
        }`}>
          {file.status === 'added' ? 'A' : file.status === 'deleted' ? 'D' : 'M'}
        </span>
        <span className="text-xs text-gray-200 font-mono truncate" title={file.path}>
          {fileName}
        </span>
      </div>

      {/* Directory path */}
      {dir && (
        <div className="text-[10px] text-gray-600 font-mono truncate mb-1 pl-5" title={dir}>
          {dir}
        </div>
      )}

      {/* Stat bar */}
      <div className="flex items-center gap-2 pl-5">
        <div
          className="h-2 rounded-sm flex overflow-hidden"
          style={{ width: `${barWidth}%`, minWidth: '4px' }}
        >
          {file.additions > 0 && (
            <div
              className="bg-green-500 h-full"
              style={{ width: `${addPct}%` }}
            />
          )}
          {file.deletions > 0 && (
            <div
              className="bg-red-500 h-full"
              style={{ width: `${delPct}%` }}
            />
          )}
        </div>
        <div className="flex gap-1.5 text-[10px] shrink-0 ml-auto">
          {file.additions > 0 && (
            <span className="text-green-400 font-mono">+{file.additions}</span>
          )}
          {file.deletions > 0 && (
            <span className="text-red-400 font-mono">-{file.deletions}</span>
          )}
        </div>
      </div>
    </div>
  )
}
