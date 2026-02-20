import { useEffect, useRef } from 'react'
import { useDiffStore } from '../../store/diffStore'
import { useCommitStore } from '../../store/commitStore'
import DiffFile from './DiffFile'

export default function DiffView() {
  const { diff, loading, error, fetchDiff } = useDiffStore()
  const selectedSha = useCommitStore(s => s.selectedSha)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    if (!selectedSha) return

    // Abort previous request
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    fetchDiff(selectedSha, controller.signal)

    return () => controller.abort()
  }, [selectedSha, fetchDiff])

  if (!selectedSha) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500 text-sm">
        Select a commit to view changes
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500 text-sm">
        Loading diff...
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full text-red-400 text-sm">
        {error}
      </div>
    )
  }

  if (!diff || diff.files.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500 text-sm">
        No changes in this commit
      </div>
    )
  }

  return (
    <div className="p-4">
      <div className="text-xs text-gray-500 mb-3">
        {diff.files.length} file{diff.files.length !== 1 ? 's' : ''} changed
      </div>
      {diff.files.map((file, i) => (
        <DiffFile
          key={`${diff.sha}-${i}`}
          file={file}
          id={`diff-file-${file.path.replace(/[^a-zA-Z0-9]/g, '-')}`}
        />
      ))}
    </div>
  )
}
