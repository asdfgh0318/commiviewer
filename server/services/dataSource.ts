export interface CommitInfo {
  sha: string
  shortSha: string
  author: string
  email: string
  date: string
  message: string
  filesChanged: number
}

export interface DiffLine {
  type: 'add' | 'delete' | 'context'
  content: string
  oldLineNo?: number
  newLineNo?: number
}

export interface DiffHunk {
  header: string
  oldStart: number
  newStart: number
  lines: DiffLine[]
}

export interface DiffFile {
  path: string
  status: 'added' | 'modified' | 'deleted' | 'renamed'
  oldPath?: string
  additions: number
  deletions: number
  hunks: DiffHunk[]
}

export interface DiffResult {
  sha: string
  files: DiffFile[]
}

export interface FileSizeEntry {
  path: string
  currentSize: number
  previousSize: number
  change: number
  additions: number
  deletions: number
  status: 'added' | 'modified' | 'deleted'
}

export interface FileSizeResult {
  sha: string
  files: FileSizeEntry[]
  totalSize: number
}

export interface RepoMetadata {
  repoName: string
  defaultBranch: string
  totalCommits: number
}

export interface ConnectionConfig {
  mode: 'local' | 'github'
  path?: string
  owner?: string
  repo?: string
  token?: string
  branch?: string
}

export interface DataSource {
  connect(config: ConnectionConfig): Promise<RepoMetadata>
  getCommits(page: number, perPage: number, branch?: string): Promise<{ commits: CommitInfo[]; hasMore: boolean }>
  getDiff(sha: string): Promise<DiffResult>
  getFileSizes(sha: string): Promise<FileSizeResult>
}

let activeSource: DataSource | null = null

export function setActiveSource(source: DataSource) {
  activeSource = source
}

export function getActiveSource(): DataSource {
  if (!activeSource) throw new Error('No repository connected')
  return activeSource
}
