import { Router } from 'express'
import { getActiveSource } from '../services/dataSource'

const router = Router()

router.get('/api/commits', async (req, res) => {
  try {
    const source = getActiveSource()
    const page = parseInt(req.query.page as string) || 1
    const perPage = parseInt(req.query.perPage as string) || 50
    const branch = req.query.branch as string | undefined
    const result = await source.getCommits(page, perPage, branch)
    res.json(result)
  } catch (e: any) {
    res.status(500).json({ error: e.message })
  }
})

router.get('/api/commits/:sha/diff', async (req, res) => {
  try {
    const source = getActiveSource()
    const diff = await source.getDiff(req.params.sha)
    res.json(diff)
  } catch (e: any) {
    res.status(500).json({ error: e.message })
  }
})

router.get('/api/commits/:sha/files', async (req, res) => {
  try {
    const source = getActiveSource()
    const files = await source.getFileSizes(req.params.sha)
    res.json(files)
  } catch (e: any) {
    res.status(500).json({ error: e.message })
  }
})

export default router
