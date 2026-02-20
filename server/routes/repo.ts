import { Router } from 'express'
import { setActiveSource } from '../services/dataSource'
import { LocalGitSource } from '../services/localGit'
import { GitHubApiSource } from '../services/githubApi'

const router = Router()

router.post('/api/repo/connect', async (req, res) => {
  try {
    const { mode, path, owner, repo, token, branch } = req.body

    let source
    if (mode === 'local') {
      source = new LocalGitSource()
    } else if (mode === 'github') {
      source = new GitHubApiSource()
    } else {
      res.status(400).json({ error: `Unknown mode: ${mode}` })
      return
    }

    const metadata = await source.connect({ mode, path, owner, repo, token, branch })
    setActiveSource(source)
    res.json(metadata)
  } catch (e: any) {
    res.status(400).json({ error: e.message })
  }
})

export default router
