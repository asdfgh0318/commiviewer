# Commiviewer

A keyboard-driven commit browser for any Git repository. Three-panel interface with commit history, syntax-highlighted diffs, and per-file change stats — all navigable with `j`/`k`.

```
┌─ Commit List ─────┬─ Diff View ─────────────────────┬─ File Stats ──────┐
│                    │                                  │                   │
│  abc1234  2h ago   │  src/App.tsx  [modified]         │  M App.tsx        │
│ ►Fix auth bug      │  @@ -10,5 +10,7 @@              │    ████░░  +42 -8 │
│  John · 5 files    │  - const old = true              │  A utils.ts       │
│                    │  + const fixed = true            │    ████    +35    │
│  def5678  5h ago   │  + const extra = false           │  D legacy.js      │
│  Add feature       │                                  │    ░░░░    -28    │
│  Jane · 3 files    │  server/index.ts  [added]        │                   │
│                    │  + import express from 'express'  │                   │
│  ...               │  + const app = express()         │                   │
│                    │                                  │                   │
└────────────────────┴──────────────────────────────────┴───────────────────┘
```

## Features

- **Keyboard navigation** — browse commits with `j`/`k` or `Shift+Arrow` keys
- **Syntax-highlighted diffs** — red/green line coloring with line numbers
- **File change stats** — git diff-stat style bars showing additions/deletions per file
- **Two data sources** — point at a local git repo or connect to any GitHub repository
- **Virtual scrolling** — handles repos with thousands of commits smoothly
- **Caching & prefetch** — diffs are cached and adjacent commits prefetched for instant navigation
- **Click-to-navigate** — click a file in the stats panel to jump to its diff
- **Dark theme** — built for terminal-loving developers

## Quick Start

```bash
git clone <repo-url> commiviewer
cd commiviewer
npm install
npm run dev
```

Open **http://localhost:5173** and connect to a repository.

### Local Mode

Enter the absolute path to any git repository on your machine:

```
/home/user/projects/my-app
```

### GitHub Mode

Enter `owner/repo` to browse any public repository:

```
facebook/react
torvalds/linux
```

For private repos or higher rate limits, add a [Personal Access Token](https://github.com/settings/tokens).

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `j` / `Shift+Down` | Next commit |
| `k` / `Shift+Up` | Previous commit |
| `?` | Toggle shortcut overlay |
| Click file header | Collapse/expand diff section |
| Click stat row | Jump to file diff |

## Architecture

```
commiviewer/
├── server/              # Express backend (:3001)
│   ├── routes/          # API endpoints
│   └── services/
│       ├── dataSource.ts    # Interface + adapter pattern
│       ├── localGit.ts      # Local repos via simple-git
│       └── githubApi.ts     # GitHub API via Octokit
├── src/                 # React frontend (Vite :5173)
│   ├── components/
│   │   ├── commits/     # CommitList, CommitTile
│   │   ├── diff/        # DiffView, DiffFile, DiffLine
│   │   ├── chart/       # FileSizeChart (diff-stat bars)
│   │   ├── connect/     # ConnectDialog
│   │   ├── layout/      # ThreePanelLayout, Header
│   │   └── ui/          # KeyboardHints
│   ├── store/           # Zustand stores (repo, commits, diff, chart)
│   ├── hooks/           # useKeyboardNavigation
│   └── utils/           # API wrapper
└── package.json
```

### API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/repo/connect` | POST | Connect to local path or GitHub repo |
| `/api/commits` | GET | Paginated commit list |
| `/api/commits/:sha/diff` | GET | Unified diff for a commit |
| `/api/commits/:sha/files` | GET | File sizes and line change stats |

### Data Source Adapter

Both local git and GitHub API implement the same `DataSource` interface, so adding new sources (GitLab, Bitbucket) is just a new class:

```typescript
interface DataSource {
  connect(config): Promise<RepoMetadata>
  getCommits(page, perPage, branch): Promise<{ commits, hasMore }>
  getDiff(sha): Promise<DiffResult>
  getFileSizes(sha): Promise<FileSizeResult>
}
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Vite |
| Styling | Tailwind CSS |
| State | Zustand |
| Virtual scroll | @tanstack/react-virtual |
| Backend | Express.js, TypeScript |
| Local git | simple-git |
| GitHub API | @octokit/rest |
| Dev runner | concurrently + tsx |

## Scripts

```bash
npm run dev      # Start frontend + backend concurrently
npm run build    # Production build
npm run server   # Backend only
```

## License

ISC
