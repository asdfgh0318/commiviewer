// Shared TypeScript types for the commiviewer project

export interface CommitInfo {
  sha: string;
  shortSha: string;
  author: string;
  email: string;
  date: string;
  message: string;
  filesChanged: number;
}

export interface DiffLine {
  type: 'add' | 'delete' | 'context';
  content: string;
  oldLineNo: number | undefined;
  newLineNo: number | undefined;
}

export interface DiffHunk {
  header: string;
  oldStart: number;
  newStart: number;
  lines: DiffLine[];
}

export interface DiffFile {
  path: string;
  status: 'added' | 'modified' | 'deleted' | 'renamed';
  oldPath: string | undefined;
  additions: number;
  deletions: number;
  hunks: DiffHunk[];
}

export interface DiffResult {
  sha: string;
  files: DiffFile[];
}

export interface FileSizeEntry {
  path: string;
  currentSize: number;
  previousSize: number;
  change: number;
  additions: number;
  deletions: number;
  status: 'added' | 'modified' | 'deleted';
}

export interface FileSizeResult {
  sha: string;
  files: FileSizeEntry[];
  totalSize: number;
}

export interface RepoConnection {
  mode: 'local' | 'github';
  path: string | undefined;
  owner: string | undefined;
  repo: string | undefined;
  token: string | undefined;
  branch: string | undefined;
}

export interface RepoMetadata {
  repoName: string;
  defaultBranch: string;
  totalCommits: number;
}
