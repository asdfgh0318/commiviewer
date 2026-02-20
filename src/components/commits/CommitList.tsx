import { useRef, useEffect } from 'react'
import { useVirtualizer } from '@tanstack/react-virtual'
import { useCommitStore } from '../../store/commitStore'
import CommitTile from './CommitTile'

export default function CommitList() {
  const { commits, selectedIndex, selectIndex, loading, hasMore, fetchCommits } = useCommitStore()
  const parentRef = useRef<HTMLDivElement>(null)

  const virtualizer = useVirtualizer({
    count: commits.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 76,
    overscan: 10,
  })

  // Auto-scroll to selected commit
  useEffect(() => {
    virtualizer.scrollToIndex(selectedIndex, { align: 'auto' })
  }, [selectedIndex, virtualizer])

  // Infinite scroll
  useEffect(() => {
    const el = parentRef.current
    if (!el) return
    const handler = () => {
      if (el.scrollTop + el.clientHeight >= el.scrollHeight - 200 && hasMore && !loading) {
        fetchCommits()
      }
    }
    el.addEventListener('scroll', handler)
    return () => el.removeEventListener('scroll', handler)
  }, [hasMore, loading, fetchCommits])

  if (commits.length === 0 && !loading) {
    return <div className="p-4 text-gray-500 text-sm">No commits loaded</div>
  }

  return (
    <div ref={parentRef} className="h-full overflow-y-auto">
      <div
        style={{ height: `${virtualizer.getTotalSize()}px`, position: 'relative' }}
      >
        {virtualizer.getVirtualItems().map(virtualItem => (
          <div
            key={virtualItem.key}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: `${virtualItem.size}px`,
              transform: `translateY(${virtualItem.start}px)`,
            }}
          >
            <CommitTile
              commit={commits[virtualItem.index]}
              selected={virtualItem.index === selectedIndex}
              onClick={() => selectIndex(virtualItem.index)}
            />
          </div>
        ))}
      </div>
      {loading && (
        <div className="p-3 text-center text-gray-500 text-xs">Loading...</div>
      )}
    </div>
  )
}
