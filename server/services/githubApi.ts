import { Octokit } from '@octokit/rest'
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

export class GitHubApiSource implements DataSource {
  private octokit!: Octokit
  private owner = ''
  private repo = ''
  private branch = ''

  async connect(config: ConnectionConfig): Promise<RepoMetadata> {
    if (!config.owner || !config.repo) {
      throw new Error('Owner and repo are required for GitHub mode')
    }

    this.owner = config.owner
    this.repo = config.repo
    this.octokit = new Octokit({ auth: config.token || undefined })

    const { data } = await this.octokit.repos.get({
      owner: this.owner,
      repo: this.repo,
    })

    this.branch = config.branch || data.default_branch

    // Approximate commit count from the default branch
    let totalCommits = 0
    try {
      const { data: commits } = await this.octokit.repos.listCommits({
        owner: this.owner,
        repo: this.repo,
        sha: this.branch,
        per_page: 1,
      })
      // GitHub doesn't give total count easily; estimate from link header
      totalCommits = commits.length > 0 ? 1000 : 0 // rough estimate
    } catch {
      totalCommits = 0
    }

    return {
      repoName: data.full_name,
      defaultBranch: this.branch,
      totalCommits,
    }
  }

  async getCommits(page: number, perPage: number, branch?: string): Promise<{
    commits: CommitInfo[]
    hasMore: boolean
  }> {
    const { data } = await this.octokit.repos.listCommits({
      owner: this.owner,
      repo: this.repo,
      sha: branch || this.branch,
      per_page: perPage + 1,
      page,
    })

    const hasMore = data.length > perPage
    const items = hasMore ? data.slice(0, perPage) : data

    const commits: CommitInfo[] = items.map(c => ({
      sha: c.sha,
      shortSha: c.sha.slice(0, 7),
      author: c.commit.author?.name || 'Unknown',
      email: c.commit.author?.email || '',
      date: c.commit.author?.date || '',
      message: c.commit.message.split('\n')[0],
      filesChanged: 0, // not available in list endpoint
    }))

    return { commits, hasMore }
  }

  async getDiff(sha: string): Promise<DiffResult> {
    const { data } = await this.octokit.repos.getCommit({
      owner: this.owner,
      repo: this.repo,
      ref: sha,
    })

    const files: DiffFile[] = (data.files || []).map(f => {
      const hunks = f.patch ? parsePatch(f.patch) : []
      let additions = 0
      let deletions = 0
      for (const h of hunks) {
        for (const l of h.lines) {
          if (l.type === 'add') additions++
          if (l.type === 'delete') deletions++
        }
      }

      let status: DiffFile['status'] = 'modified'
      if (f.status === 'added') status = 'added'
      else if (f.status === 'removed') status = 'deleted'
      else if (f.status === 'renamed') status = 'renamed'

      return {
        path: f.filename,
        status,
        oldPath: f.previous_filename,
        additions,
        deletions,
        hunks,
      }
    })

    return { sha, files }
  }

  async getFileSizes(sha: string): Promise<FileSizeResult> {
    // Get commit details with file stats
    const { data } = await this.octokit.repos.getCommit({
      owner: this.owner,
      repo: this.repo,
      ref: sha,
    })

    // Try to get the tree for file sizes
    let treeSizes = new Map<string, number>()
    try {
      const { data: tree } = await this.octokit.git.getTree({
        owner: this.owner,
        repo: this.repo,
        tree_sha: sha,
        recursive: 'true',
      })
      for (const entry of tree.tree) {
        if (entry.type === 'blob' && entry.path && entry.size !== undefined) {
          treeSizes.set(entry.path, entry.size)
        }
      }
    } catch {
      // Tree might be too large; fall back to just using diff stats
    }

    // Get parent tree sizes for comparison
    let parentSizes = new Map<string, number>()
    if (data.parents.length > 0) {
      try {
        const { data: parentTree } = await this.octokit.git.getTree({
          owner: this.owner,
          repo: this.repo,
          tree_sha: data.parents[0].sha,
          recursive: 'true',
        })
        for (const entry of parentTree.tree) {
          if (entry.type === 'blob' && entry.path && entry.size !== undefined) {
            parentSizes.set(entry.path, entry.size)
          }
        }
      } catch {
        // Fall back gracefully
      }
    }

    const files: FileSizeEntry[] = (data.files || []).map(f => {
      const currentSize = treeSizes.get(f.filename) ?? 0
      const previousSize = parentSizes.get(f.previous_filename || f.filename) ?? 0

      let status: FileSizeEntry['status'] = 'modified'
      if (f.status === 'added') status = 'added'
      else if (f.status === 'removed') status = 'deleted'

      return {
        path: f.filename,
        currentSize,
        previousSize,
        change: currentSize - previousSize,
        additions: f.additions || 0,
        deletions: f.deletions || 0,
        status,
      }
    })

    files.sort((a, b) => (b.additions + b.deletions) - (a.additions + a.deletions))

    const totalSize = files.reduce((sum, f) => sum + f.currentSize, 0)

    return { sha, files, totalSize }
  }
}

function parsePatch(patch: string): DiffHunk[] {
  const hunks: DiffHunk[] = []
  let currentHunk: DiffHunk | null = null
  let oldLine = 0
  let newLine = 0

  for (const line of patch.split('\n')) {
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
    } else if (line.startsWith('-')) {
      currentHunk.lines.push({
        type: 'delete',
        content: line.slice(1),
        oldLineNo: oldLine++,
      })
    } else if (line.startsWith(' ') || line === '') {
      currentHunk.lines.push({
        type: 'context',
        content: line.slice(1),
        oldLineNo: oldLine++,
        newLineNo: newLine++,
      })
    }
  }

  if (currentHunk) hunks.push(currentHunk)
  return hunks
}
