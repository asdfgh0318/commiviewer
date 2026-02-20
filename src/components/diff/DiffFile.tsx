import { useState } from 'react'
import type { DiffFile as DiffFileType } from '../../types'
import DiffLineComponent from './DiffLine'

interface Props {
  file: DiffFileType
  id?: string
}

export default function DiffFile({ file, id }: Props) {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <div id={id} className="border border-gray-800 rounded mb-3 overflow-hidden">
      {/* File header */}
      <div
        className="flex items-center gap-2 px-3 py-2 bg-gray-800/60 cursor-pointer hover:bg-gray-800"
        onClick={() => setCollapsed(!collapsed)}
      >
        <span className="text-gray-500 text-xs select-none">{collapsed ? '▶' : '▼'}</span>
        <span className="text-sm text-gray-200 font-mono truncate">{file.path}</span>
        {file.status === 'renamed' && file.oldPath && (
          <span className="text-xs text-gray-500">← {file.oldPath}</span>
        )}
        <span className="ml-auto flex gap-2">
          {file.additions > 0 && (
            <span className="text-xs text-green-400 font-mono">+{file.additions}</span>
          )}
          {file.deletions > 0 && (
            <span className="text-xs text-red-400 font-mono">-{file.deletions}</span>
          )}
        </span>
        <span className={`text-xs px-1.5 py-0.5 rounded ${
          file.status === 'added' ? 'bg-green-900/50 text-green-400' :
          file.status === 'deleted' ? 'bg-red-900/50 text-red-400' :
          file.status === 'renamed' ? 'bg-blue-900/50 text-blue-400' :
          'bg-yellow-900/50 text-yellow-400'
        }`}>
          {file.status}
        </span>
      </div>

      {/* Hunks */}
      {!collapsed && (
        <div className="overflow-x-auto">
          {file.hunks.map((hunk, i) => (
            <div key={i}>
              <div className="bg-blue-900/20 text-blue-300 text-xs font-mono px-3 py-0.5">
                {hunk.header}
              </div>
              {hunk.lines.map((line, j) => (
                <DiffLineComponent key={j} line={line} />
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
