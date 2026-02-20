import express from 'express'
import cors from 'cors'
import repoRoutes from './routes/repo'
import commitRoutes from './routes/commits'

const app = express()
const PORT = 3001

app.use(cors())
app.use(express.json())

app.use(repoRoutes)
app.use(commitRoutes)

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
