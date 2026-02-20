import { useEffect, useRef } from 'react'
import { useCommitStore } from '../store/commitStore'

export function useKeyboardNavigation() {
  const selectNext = useCommitStore(s => s.selectNext)
  const selectPrev = useCommitStore(s => s.selectPrev)
  const debounceRef = useRef<number | null>(null)

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // Don't capture when typing in inputs
      const target = e.target as HTMLElement
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return

      const isDown = (e.key === 'j' && !e.ctrlKey && !e.metaKey) ||
                     (e.key === 'ArrowDown' && e.shiftKey)
      const isUp = (e.key === 'k' && !e.ctrlKey && !e.metaKey) ||
                   (e.key === 'ArrowUp' && e.shiftKey)

      if (isDown || isUp) {
        e.preventDefault()
        if (isDown) selectNext()
        if (isUp) selectPrev()
      }
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [selectNext, selectPrev])
}
