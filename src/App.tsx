import { useEffect } from 'react'
import Header from './components/layout/Header'
import ThreePanelLayout from './components/layout/ThreePanelLayout'
import CommitList from './components/commits/CommitList'
import DiffView from './components/diff/DiffView'
import FileSizeChart from './components/chart/FileSizeChart'
import ConnectDialog from './components/connect/ConnectDialog'
import KeyboardHints from './components/ui/KeyboardHints'
import { useRepoStore } from './store/repoStore'
import { useCommitStore } from './store/commitStore'
import { useKeyboardNavigation } from './hooks/useKeyboardNavigation'

function App() {
  const { metadata, connect } = useRepoStore()
  const { fetchCommits, reset } = useCommitStore()

  useKeyboardNavigation()

  // Try to restore saved connection on mount
  useEffect(() => {
    const saved = localStorage.getItem('commiviewer:connection')
    if (saved) {
      try {
        connect(JSON.parse(saved))
      } catch {}
    }
  }, [])

  // Fetch commits when connected
  useEffect(() => {
    if (metadata) {
      reset()
      fetchCommits(1)
    }
  }, [metadata])

  return (
    <div className="h-full flex flex-col bg-gray-950 text-gray-100">
      <Header />
      {!metadata ? (
        <ConnectDialog />
      ) : (
        <ThreePanelLayout
          left={<CommitList />}
          center={<DiffView />}
          right={<FileSizeChart />}
        />
      )}
      {metadata && <KeyboardHints />}
    </div>
  )
}

export default App
