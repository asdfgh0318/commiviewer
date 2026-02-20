import type { CommitInfo } from '../../types'

interface Props {
  commit: CommitInfo
  selected: boolean
  onClick: () => void
}

function timeAgo(dateStr: string): string {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days}d ago`
  const months = Math.floor(days / 30)
  return `${months}mo ago`
}

export default function CommitTile({ commit, selected, onClick }: Props) {
  return (
    <div
      onClick={onClick}
      className={`
        px-3 py-2.5 cursor-pointer border-l-4 transition-colors
        ${selected
          ? 'border-blue-500 bg-gray-800/80'
          : 'border-transparent hover:bg-gray-800/40'}
      `}
    >
      <div className="flex items-center gap-2 mb-1">
        <span className="font-mono text-xs text-blue-400">{commit.shortSha}</span>
        <span className="text-xs text-gray-500 ml-auto">{timeAgo(commit.date)}</span>
      </div>
      <p className="text-sm text-gray-200 truncate leading-snug">{commit.message}</p>
      <div className="flex items-center gap-2 mt-1">
        <span className="text-xs text-gray-500">{commit.author}</span>
        {commit.filesChanged > 0 && (
          <span className="text-xs text-gray-600">{commit.filesChanged} files</span>
        )}
      </div>
    </div>
  )
}
