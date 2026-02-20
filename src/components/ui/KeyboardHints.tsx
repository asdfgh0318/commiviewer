import { useState, useEffect } from 'react'

const shortcuts = [
  { keys: ['j', 'Shift+Down'], action: 'Next commit' },
  { keys: ['k', 'Shift+Up'], action: 'Previous commit' },
  { keys: ['?'], action: 'Toggle this overlay' },
]

export default function KeyboardHints() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return
      if (e.key === '?') {
        e.preventDefault()
        setVisible(v => !v)
      }
      if (e.key === 'Escape') setVisible(false)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  if (!visible) {
    return (
      <div className="fixed bottom-3 right-3 text-[10px] text-gray-600 select-none">
        Press <kbd className="px-1 py-0.5 bg-gray-800 rounded text-gray-400">?</kbd> for shortcuts
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={() => setVisible(false)}>
      <div className="bg-gray-900 border border-gray-700 rounded-lg p-5 w-[340px] shadow-2xl" onClick={e => e.stopPropagation()}>
        <h3 className="text-sm font-semibold mb-3 text-gray-200">Keyboard Shortcuts</h3>
        <div className="space-y-2">
          {shortcuts.map(s => (
            <div key={s.action} className="flex items-center justify-between">
              <span className="text-xs text-gray-400">{s.action}</span>
              <div className="flex gap-1">
                {s.keys.map(k => (
                  <kbd key={k} className="px-1.5 py-0.5 bg-gray-800 border border-gray-700 rounded text-[11px] text-gray-300 font-mono">
                    {k}
                  </kbd>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 text-[10px] text-gray-600 text-center">
          Press <kbd className="px-1 py-0.5 bg-gray-800 rounded">Esc</kbd> or click outside to close
        </div>
      </div>
    </div>
  )
}
