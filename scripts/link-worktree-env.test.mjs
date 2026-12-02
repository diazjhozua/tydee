// Tests for scripts/link-worktree-env.ps1. Each test builds a throwaway repo in the OS temp
// directory, so the real checkout and its local config are never touched.
// The script runs under Windows PowerShell, so the tests skip on other platforms.
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

const scriptSource = path.join(path.dirname(fileURLToPath(import.meta.url)), 'link-worktree-env.ps1')
const skip = process.platform === 'win32' ? false : 'runs under Windows PowerShell only'
const apiFile = path.join('src', 'Web.Api', 'appsettings.Development.json')
const clientFile = path.join('src', 'Web.Client', '.env.local')

function git(cwd, ...args) {
  execFileSync('git', ['-c', 'user.name=test', '-c', 'user.email=test@example.com', ...args], {
    cwd,
    stdio: 'pipe',
  })
}

function makeDirs(base) {
  mkdirSync(path.join(base, 'src', 'Web.Api'), { recursive: true })
  mkdirSync(path.join(base, 'src', 'Web.Client'), { recursive: true })
}

// A throwaway main checkout with a copy of the script and a first commit.
function makeRepo() {
  const root = mkdtempSync(path.join(tmpdir(), 'link-env-'))
  const repo = path.join(root, 'main')
  mkdirSync(path.join(repo, 'scripts'), { recursive: true })
  copyFileSync(scriptSource, path.join(repo, 'scripts', 'link-worktree-env.ps1'))
  makeDirs(repo)
  git(repo, 'init', '-q')
  git(repo, 'commit', '--allow-empty', '-qm', 'init')
  return { root, repo }
}

function addWorktree(repo, name) {
  const worktree = path.join(path.dirname(repo), name)
  git(repo, 'worktree', 'add', '-q', '-b', name, worktree)
  makeDirs(worktree)
  return worktree
}

function runScript(repo, worktree) {
  return spawnSync(
    'powershell',
    [
      '-NoProfile',
      '-ExecutionPolicy',
      'Bypass',
      '-File',
      path.join(repo, 'scripts', 'link-worktree-env.ps1'),
      '-Worktree',
      worktree,
    ],
    { cwd: repo, encoding: 'utf8' },
  )
}

test('refuses a directory that git worktree list does not show, and links nothing', { skip }, () => {
  const { root, repo } = makeRepo()
  try {
    const stray = path.join(root, 'stray')
    makeDirs(stray)

    const result = runScript(repo, stray)

    assert.notEqual(result.status, 0)
    assert.match(result.stderr + result.stdout, /Refusing/)
    assert.equal(existsSync(path.join(stray, apiFile)), false)
    assert.equal(existsSync(path.join(stray, clientFile)), false)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('links a worktree that git lists, whatever the path spelling', { skip }, () => {
  const { root, repo } = makeRepo()
  try {
    const worktree = addWorktree(repo, 'wt-listed')
    // Forward slashes and a lowercase drive letter: git prints C:/ and Resolve-Path prints C:\.
    const spelled = worktree.replace(/\\/g, '/').replace(/^[A-Z]:/, (drive) => drive.toLowerCase())

    const result = runScript(repo, spelled)

    assert.equal(result.status, 0, result.stderr)
    // A hard link shares the source's file index, so the inode numbers must match.
    assert.equal(statSync(path.join(worktree, apiFile)).ino, statSync(path.join(repo, apiFile)).ino)
    assert.equal(statSync(path.join(worktree, clientFile)).ino, statSync(path.join(repo, clientFile)).ino)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})

test('treats the main checkout as a target that gets nothing linked', { skip }, () => {
  const { root, repo } = makeRepo()
  try {
    const result = runScript(repo, repo)

    assert.equal(result.status, 0, result.stderr)
    assert.doesNotMatch(result.stdout, /linked: /)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
})
