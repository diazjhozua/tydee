// git-specific readers for the PreToolUse guards, built on the shared shell reader.

import fs from 'node:fs'
import path from 'node:path'

import { commandName, findCommands, WINDOWS_WRAPPERS } from './shell.mjs'
import { isLocalOnlyPath, isSecretBasename } from './secrets.mjs'

const GLOBAL_OPTIONS_WITH_VALUE = new Set(['-C', '-c', '--git-dir', '--work-tree', '--namespace', '--exec-path'])
// Shells and runners whose text can hold a git command. PowerShell and cmd come from the shared reader.
const SHELL_LIKE = new Set(['bash', 'sh', 'zsh', 'dash', 'ksh', 'fish', 'eval', 'xargs', 'su', 'ssh', ...WINDOWS_WRAPPERS])
const EMPTY_WORD = { value: '', expandable: false }
// `git push` long options that take a separate value (that value is not the remote or a refspec), and the long
// options that force a push or push every branch. Git accepts any unique prefix of a long option, so these are
// matched by prefix (see longOptionMatches).
const PUSH_VALUE_LONG = ['--push-option', '--receive-pack', '--exec', '--repo', '--recurse-submodules']
const PUSH_FORCE_LONG = ['--force', '--force-with-lease', '--mirror', '--delete']
const PUSH_ALL_LONG = ['--all', '--mirror']
const CONFIG_READ_FLAGS = new Set(['--get', '--get-all', '--get-regexp', '--get-urlmatch', '--list', '-l'])

// Every git invocation in the command, with global options skipped. `args` are the words after
// the subcommand, as decoded words ({ value, expandable }).
export function gitInvocations(command) {
  return findCommands(command)
    .filter((c) => c.name === 'git')
    .map((c) => {
      const args = c.words.slice(1)
      let k = 0
      while (k < args.length && args[k].value.startsWith('-')) {
        k += GLOBAL_OPTIONS_WITH_VALUE.has(args[k].value) ? 2 : 1
      }
      // `globals` are the options before the subcommand (-C, -c, --git-dir, ...). They can move the target repo or config.
      return { subcommand: args[k]?.value ?? '', args: args.slice(k + 1), globals: args.slice(0, k) }
    })
}

// Split `git commit` arguments into message words and option strings. Message values (-m, --message,
// the cluster form -am/-ammsg) are not options, so a message such as "fix: drop -n alias" is not a flag.
export function commitOptions(args) {
  const messages = []
  const flags = []
  let usesFile = false

  for (let k = 0; k < args.length; k++) {
    const word = args[k]
    const v = word.value

    if (v === '--message') {
      messages.push(args[++k] ?? EMPTY_WORD)
      continue
    }
    if (v.startsWith('--message=')) {
      messages.push({ value: v.slice('--message='.length), expandable: word.expandable })
      continue
    }
    if (v === '-F' || v === '--file') {
      usesFile = true
      k++
      continue
    }
    if (v.startsWith('--file=') || /^-F./.test(v)) {
      usesFile = true
      continue
    }
    const short = /^-([a-zA-Z]*)m(.*)$/.exec(v)
    if (short && !v.startsWith('--')) {
      if (short[1]) {
        flags.push(`-${short[1]}`)
      }
      if (short[2]) {
        messages.push({ value: short[2], expandable: word.expandable })
      } else {
        messages.push(args[++k] ?? EMPTY_WORD)
      }
      continue
    }
    flags.push(v)
  }

  return { messages, flags, usesFile }
}

// Name of the branch checked out at the repo root `dir`: the name, null when detached, undefined when unreadable.
// Reads HEAD directly. A linked worktree's .git is a file that points at its gitdir, so both layouts are followed.
export function currentBranch(dir) {
  try {
    let gitDir = path.join(dir, '.git')
    if (fs.statSync(gitDir).isFile()) {
      const pointer = /^gitdir:\s*(.+)$/m.exec(fs.readFileSync(gitDir, 'utf8'))
      if (!pointer) {
        return undefined
      }
      gitDir = path.resolve(dir, pointer[1].trim())
    }
    const head = fs.readFileSync(path.join(gitDir, 'HEAD'), 'utf8').trim()
    const ref = /^ref:\s*refs\/heads\/(.+)$/.exec(head)
    return ref ? ref[1] : null
  } catch {
    return undefined
  }
}

// `git push` to a protected branch: a forced push (-f, --force, --force-with-lease, --mirror, -d, --delete), a `+`
// refspec, or a deletion such as `:main`. Every operand is a candidate destination, the first included, so a refspec
// in the remote's position (`push -f HEAD:main`, remote omitted) still counts. Only destinations of main or master
// count, so `fix/main-menu` is not treated as main. `HEAD` as a destination, or a forced push with at most a remote,
// pushes the current branch: `branch` is that name (see currentBranch). An unknown branch counts as protected.
export function pushesProtectedBranch(args, branch) {
  const { forced, allBranches, operands } = parsePush(args)
  // A glob destination such as refs/heads/* can match main, so it counts as protected. An empty destination is the
  // bare `:` refspec (matching branches), which a forced push can overwrite main with.
  const isProtected = (name) =>
    name === undefined || name === '' || name === 'main' || name === 'master' || Boolean(name?.includes('*'))

  // --all and --mirror push every branch, main included, so a forced one counts without a refspec.
  if (forced && allBranches) {
    return true
  }
  // At most one operand (the remote, or nothing) is a forced push of the current branch.
  if (forced && operands.length <= 1 && isProtected(branch)) {
    return true
  }

  return operands.some((operand) => {
    const destination = destinationOf(operand, branch)
    // `:main` deletes main, which is destructive without force too. A bare `:` has no destination, so it needs force.
    const deletes = /^\+?:/.test(operand) && destination !== ''
    return (forced || operand.startsWith('+') || deletes) && isProtected(destination)
  })
}

// True when the push can overwrite or delete remote refs: a forced flag, a `+` refspec, or a deletion or matching
// refspec. A repo, config, or directory redirect makes such a push unverifiable, so the guard blocks it.
export function pushIsForcing(args) {
  const { forced, operands } = parsePush(args)
  return forced || operands.some((operand) => operand.startsWith('+') || /^:/.test(operand))
}

// Parsed `git push` arguments: whether a forcing flag (or a unique prefix of one) is present, whether every branch is
// pushed, and the operands (remote and refspecs) left after option values.
function parsePush(args) {
  const values = args.map((a) => a.value)
  // -f or -d can sit in a short cluster such as -fu, -uf, or -du.
  const forced = values.some((v) => longOptionMatches(v, PUSH_FORCE_LONG) || /^-[a-zA-Z]*[fd][a-zA-Z]*$/.test(v))
  const allBranches = values.some((v) => longOptionMatches(v, PUSH_ALL_LONG))
  const operands = []
  for (let k = 0; k < values.length; k++) {
    if (takesPushValue(values[k])) {
      k++
    } else if (!values[k].startsWith('-')) {
      operands.push(values[k])
    }
  }
  return { forced, allBranches, operands }
}

// Options that consume the next word: -o, and a short cluster ending in o (-fo), and a PUSH_VALUE_LONG name by prefix.
// `--name=value` carries its own value and consumes nothing.
function takesPushValue(v) {
  if (/^-[a-zA-Z]*o$/.test(v)) {
    return true
  }
  return v.length > 2 && v.startsWith('--') && !v.includes('=') && PUSH_VALUE_LONG.some((name) => name.startsWith(v))
}

// Git takes a long option by any unique prefix (`--del` is `--delete`, `--al` is `--all`). The token matches when its
// name (before any `=`) is a prefix of one of `names`. A prefix git would reject as ambiguous matches too, so that only
// over-blocks.
function longOptionMatches(token, names) {
  const name = token.split('=')[0]
  return name.startsWith('--') && name.length > 2 && names.some((n) => n.startsWith(name))
}

// Branch a refspec writes to: a leading `+` and the source side are dropped, `refs/heads/` is stripped, and `HEAD`
// means the current branch. A bare operand is its own destination.
function destinationOf(refspec, branch) {
  const source = refspec.replace(/^\+/, '')
  const destination = (source.includes(':') ? source.slice(source.lastIndexOf(':') + 1) : source).replace(
    /^refs\/heads\//,
    '',
  )
  return destination === 'HEAD' ? branch : destination
}

// `git config` writes (not reads) that change aliases or core.hookspath.
export function writesProtectedConfig(args) {
  if (args.some((a) => CONFIG_READ_FLAGS.has(a.value))) {
    return false
  }
  return args.some((a) => !a.value.startsWith('-') && /^(alias\.|core\.hookspath$)/i.test(a.value))
}

// `git add` of a secret or local-only path, or an add the guard cannot check. A forced add (-f) stages ignored files, so
// with -f a stage-all flag (-A, --all), a pathspec file, a pathspec that is not one plain file (`.`, a glob, a
// directory, a missing path), or a redirect (`redirected`: -C, -c, GIT_DIR, or a cd) is blocked. An expansion can
// supply a flag or a path the guard cannot see, so any expandable word is blocked. Unforced -A and `.` stay allowed:
// gitignore keeps secrets out of them.
export function addsSecretPath(args, root, redirected) {
  if (args.some((a) => a.expandable)) {
    return true
  }
  const forced = args.some((a) => longOptionMatches(a.value, ['--force']) || /^-[a-zA-Z]*f[a-zA-Z]*$/.test(a.value))
  if (forced) {
    const stagesAll = args.some((a) => longOptionMatches(a.value, ['--all']) || /^-[a-zA-Z]*A[a-zA-Z]*$/.test(a.value))
    const pathsFromFile = args.some((a) => longOptionMatches(a.value, ['--pathspec-from-file']))
    if (redirected || stagesAll || pathsFromFile) {
      return true
    }
  }
  return args.some((a) => {
    if (a.value.startsWith('-')) {
      return false
    }
    // Backslashes are slashes, and `.`, `..`, and doubled slashes are resolved, so `.claude/hooks/../settings.local.json`
    // is checked as `.claude/settings.local.json`.
    const normalized = path.posix.normalize(a.value.replace(/\\/g, '/'))
    const base = normalized.split('/').pop()
    return isSecretBasename(base) || isLocalOnlyPath(normalized) || (forced && isNonFilePathspec(normalized, root))
  })
}

// A forced-add pathspec that is not one existing regular file under `root`: `.`, magic (`:`), a glob, a directory,
// or a missing path. When the file cannot be checked (no root, unreadable), it fails closed.
function isNonFilePathspec(normalized, root) {
  if (normalized === '' || normalized === '.' || normalized.startsWith(':') || /[*?[]/.test(normalized)) {
    return true
  }
  try {
    return !fs.statSync(path.resolve(root, normalized)).isFile()
  } catch {
    return true
  }
}

// `git log` and `git ls-files` take paths and patterns as data: `git log --grep=commit -- scripts/sh` runs no shell.
const GIT_DATA_SUBCOMMANDS = new Set(['log', 'ls-files'])

function isGitDataCommand(raw) {
  return raw.length > 1 && commandName(raw[0].value) === 'git' && GIT_DATA_SUBCOMMANDS.has(raw[1].value)
}

// A shell wrapper (sh -c, bash -c, eval, xargs, su, ssh) that runs git commit, which would bypass
// the commit-message check when the wrapped command is not validated as a commit.
export function wrapsGitCommit(command) {
  return findCommands(command).some(
    (c) =>
      !isGitDataCommand(c.raw) &&
      c.raw.some((w) => SHELL_LIKE.has(commandName(w.value))) &&
      /\bgit\b[\s\S]*\bcommit\b/.test(c.raw.map((w) => w.value).join(' ')),
  )
}
