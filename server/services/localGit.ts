import simpleGit, { SimpleGit } from 'simple-git'
import type {
  DataSource,
  ConnectionConfig,
  RepoMetadata,
  CommitInfo,
  DiffResult,
  DiffFile,
  DiffHunk,
  DiffLine,
  FileSizeResult,
  FileSizeEntry,
} from './dataSource'

export class LocalGitSource implements DataSource {
  private git!: SimpleGit
  private repoPath = ''
  private branch = ''

  async connect(config: ConnectionConfig): Promise<RepoMetadata> {
    if (!config.path) throw new Error('Path is required for local mode')
    this.repoPath = config.path
    this.git = simpleGit(config.path)

    const isRepo = await this.git.checkIsRepo()
    if (!isRepo) throw new Error(`Not a git repository: ${config.path}`)

    const branchInfo = await this.git.branch()
    this.branch = config.branch || branchInfo.current

    // Get approximate commit count
    const countRaw = await this.git.raw(['rev-list', '--count', this.branch])
    const totalCommits = parseInt(countRaw.trim(), 10) || 0

    // Get repo name from directory
    const parts = config.path.replace(/\/+$/, '').split('/')
    const repoName = parts[parts.length - 1] || 'unknown'

    return {
      repoName,
      defaultBranch: this.branch,
      totalCommits,
    }
  }

  async getCommits(page: number, perPage: number, branch?: string): Promise<{
    commits: CommitInfo[]
    hasMore: boolean
  }> {
    const skip = (page - 1) * perPage
    const targetBranch = branch || this.branch
    const SEP = '---COMMIT---'

    const logRaw = await this.git.raw([
      'log',
      targetBranch,
      `--skip=${skip}`,
      `-n`,
      `${perPage + 1}`,
      `--format=${SEP}%n%H%n%h%n%an%n%ae%n%aI%n%s`,
      '--shortstat',
    ])

    const commits: CommitInfo[] = []
    const blocks = logRaw.split(SEP).filter(b => b.trim())

    for (const block of blocks) {
      const lines = block.trim().split('\n').filter(l => l !== '')
      if (lines.length < 6) continue

      // Lines 0-5: sha, shortSha, author, email, date, message
      // Line 6 (if present): shortstat like "3 files changed, 10 insertions(+)"
      const filesChangedMatch = lines[6]?.match(/(\d+) files? changed/)
      commits.push({
        sha: lines[0],
        shortSha: lines[1],
        author: lines[2],
        email: lines[3],
        date: lines[4],
        message: lines[5],
        filesChanged: filesChangedMatch ? parseInt(filesChangedMatch[1], 10) : 0,
      })
    }

    const hasMore = commits.length > perPage
    if (hasMore) commits.pop()

    return { commits, hasMore }
  }

  async getDiff(sha: string): Promise<DiffResult> {
    let raw: string
    try {
      raw = await this.git.raw(['diff', `${sha}^`, sha, '--unified=3'])
    } catch {
      // First commit has no parent
      raw = await this.git.raw(['diff', '--root', sha, '--unified=3'])
    }

    const files = parseUnifiedDiff(raw)
    return { sha, files }
  }

  async getFileSizes(sha: string): Promise<FileSizeResult> {
    // Get current tree
    const currentTree = await this.git.raw(['ls-tree', '-r', '-l', sha])
    const currentFiles = parseTreeOutput(currentTree)

    // Get parent tree
    let parentFiles: Map<string, number> = new Map()
    try {
      const parentTree = await this.git.raw(['ls-tree', '-r', '-l', `${sha}^`])
      parentFiles = parseTreeOutput(parentTree)
    } catch {
      // First commit, no parent
    }

    // Get numstat for line-level additions/deletions
    let numstatRaw: string
    try {
      numstatRaw = await this.git.raw(['diff', '--numstat', `${sha}^`, sha])
    } catch {
      numstatRaw = await this.git.raw(['diff', '--root', '--numstat', sha])
    }
    const numstat = parseNumstat(numstatRaw)

    const files: FileSizeEntry[] = []
    let totalSize = 0

    for (const [path, stats] of numstat) {
      const currentSize = currentFiles.get(path) ?? 0
      const previousSize = parentFiles.get(path) ?? 0
      let status: 'added' | 'modified' | 'deleted' = 'modified'
      if (!parentFiles.has(path)) status = 'added'
      else if (!currentFiles.has(path)) status = 'deleted'

      files.push({
        path,
        currentSize,
        previousSize,
        change: currentSize - previousSize,
        additions: stats.additions,
        deletions: stats.deletions,
        status,
      })
      totalSize += currentSize
    }

    // Sort by total lines changed (additions + deletions)
    files.sort((a, b) => (b.additions + b.deletions) - (a.additions + a.deletions))

    return { sha, files, totalSize }
  }
}

function parseNumstat(raw: string): Map<string, { additions: number; deletions: number }> {
  const result = new Map<string, { additions: number; deletions: number }>()
  for (const line of raw.trim().split('\n')) {
    if (!line) continue
    // Format: additions\tdeletions\tpath  (binary files show - - path)
    const match = line.match(/^(\d+|-)\t(\d+|-)\t(.+)$/)
    if (match) {
      result.set(match[3], {
        additions: match[1] === '-' ? 0 : parseInt(match[1], 10),
        deletions: match[2] === '-' ? 0 : parseInt(match[2], 10),
      })
    }
  }
  return result
}

function parseTreeOutput(raw: string): Map<string, number> {
  const result = new Map<string, number>()
  for (const line of raw.trim().split('\n')) {
    if (!line) continue
    // Format: mode type hash    size\tpath
    const match = line.match(/^\S+\s+\S+\s+\S+\s+(\d+)\t(.+)$/)
    if (match) {
      result.set(match[2], parseInt(match[1], 10))
    }
  }
  return result
}

function parseUnifiedDiff(raw: string): DiffFile[] {
  const files: DiffFile[] = []
  const fileSections = raw.split(/^diff --git /m).filter(Boolean)

  for (const section of fileSections) {
    const lines = section.split('\n')

    // Extract file paths
    const headerMatch = lines[0].match(/a\/(.+)\s+b\/(.+)/)
    if (!headerMatch) continue

    const oldPath = headerMatch[1]
    const newPath = headerMatch[2]

    // Determine status
    let status: DiffFile['status'] = 'modified'
    if (lines.some(l => l.startsWith('new file'))) status = 'added'
    else if (lines.some(l => l.startsWith('deleted file'))) status = 'deleted'
    else if (lines.some(l => l.startsWith('rename from'))) status = 'renamed'

    // Parse hunks
    const hunks: DiffHunk[] = []
    let currentHunk: DiffHunk | null = null
    let oldLine = 0
    let newLine = 0
    let additions = 0
    let deletions = 0

    for (const line of lines) {
      const hunkMatch = line.match(/^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@(.*)/)
      if (hunkMatch) {
        if (currentHunk) hunks.push(currentHunk)
        oldLine = parseInt(hunkMatch[1], 10)
        newLine = parseInt(hunkMatch[2], 10)
        currentHunk = {
          header: line,
          oldStart: oldLine,
          newStart: newLine,
          lines: [],
        }
        continue
      }

      if (!currentHunk) continue

      if (line.startsWith('+')) {
        currentHunk.lines.push({
          type: 'add',
          content: line.slice(1),
          newLineNo: newLine++,
        })
        additions++
      } else if (line.startsWith('-')) {
        currentHunk.lines.push({
          type: 'delete',
          content: line.slice(1),
          oldLineNo: oldLine++,
        })
        deletions++
      } else if (line.startsWith(' ')) {
        currentHunk.lines.push({
          type: 'context',
          content: line.slice(1),
          oldLineNo: oldLine++,
          newLineNo: newLine++,
        })
      }
    }

    if (currentHunk) hunks.push(currentHunk)

    files.push({
      path: newPath,
      status,
      oldPath: status === 'renamed' ? oldPath : undefined,
      additions,
      deletions,
      hunks,
    })
  }

  return files
}
