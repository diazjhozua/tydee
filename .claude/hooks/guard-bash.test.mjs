// Run with: node --test .claude/hooks/*.test.mjs
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { test } from 'node:test'

const guard = path.join(path.dirname(fileURLToPath(import.meta.url)), 'guard-bash.mjs')

// `cwd` is the hook input's session directory; omitted, the guard falls back to CLAUDE_PROJECT_DIR.
function exitCodeFor(command, projectDir, cwd) {
  const hookInput = cwd ? { cwd, tool_input: { command } } : { tool_input: { command } }
  const result = spawnSync(process.execPath, [guard], {
    input: JSON.stringify(hookInput),
    encoding: 'utf8',
    env: projectDir ? { ...process.env, CLAUDE_PROJECT_DIR: projectDir } : process.env,
  })
  return result.status
}

// Runs the guard against a temporary worktree. `linked` makes its src/Web.Client/node_modules a junction.
// `command` may be a function of the worktree root, for commands that name the root path.
function exitCodeInWorktree(command, linked) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'guard-worktree-'))
  const client = path.join(root, 'src', 'Web.Client')
  fs.mkdirSync(client, { recursive: true })
  const modules = path.join(client, 'node_modules')
  if (linked) {
    const shared = path.join(root, 'shared-node_modules')
    fs.mkdirSync(shared)
    fs.symlinkSync(shared, modules, 'junction')
  } else {
    fs.mkdirSync(modules)
  }
  try {
    return exitCodeFor(typeof command === 'function' ? command(root) : command, root)
  } finally {
    if (linked) {
      fs.rmdirSync(modules)
    }
    fs.rmSync(root, { recursive: true, force: true })
  }
}

// Runs the guard from a temporary repo whose HEAD holds `head` (a `ref: refs/heads/...` line or a commit id).
function exitCodeOnBranch(command, head) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'guard-branch-'))
  fs.mkdirSync(path.join(root, '.git'))
  fs.writeFileSync(path.join(root, '.git', 'HEAD'), `${head}\n`)
  try {
    return exitCodeFor(command, root, root)
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
}

const MAIN = 'ref: refs/heads/main'
const FEATURE = 'ref: refs/heads/fix/64-shell-guard'
const DETACHED = '0123456789abcdef0123456789abcdef01234567'

test('blocks a forced push to main inside powershell -Command', () => {
  assert.equal(exitCodeFor('powershell -Command "git push --force origin HEAD:main"'), 2)
})

test('blocks a forced push to main inside pwsh -c', () => {
  assert.equal(exitCodeFor('pwsh -c git push -f origin main'), 2)
})

test('blocks a forced push to main inside an unquoted cmd /c', () => {
  assert.equal(exitCodeFor('cmd /c git push --force origin main'), 2)
})

test('blocks a commit that skips hooks inside cmd /c', () => {
  assert.equal(exitCodeFor('cmd /c "git commit --no-verify -m feat"'), 2)
})

test('blocks a wrapped git commit in powershell, like sh -c', () => {
  assert.equal(exitCodeFor('powershell -Command "git commit -m \'feat: x\'"'), 2)
})

test('blocks staging a secret file inside powershell -Command', () => {
  assert.equal(exitCodeFor('powershell -Command "git add .env"'), 2)
})

test('blocks a forced push hidden behind the PowerShell call operator', () => {
  assert.equal(exitCodeFor('powershell -Command "& \'git\' push --force origin main"'), 2)
})

test('blocks every -EncodedCommand payload', () => {
  assert.equal(exitCodeFor('powershell -EncodedCommand ZwBpAHQAIABwAHUAcwBoACAALQAtAGYAbwByAGMAZQAgAG8AcgBpAGcAaQBuACAAbQBhAGkAbgA='), 2)
})

test('blocks a cmd caret that hides a forced push to main', () => {
  assert.equal(exitCodeFor('cmd /c "git push --force origin ^main"'), 2)
})

test('blocks a cmd apostrophe that hides a forced push to main', () => {
  assert.equal(exitCodeFor('cmd /c "echo don\'t & git push --force origin main"'), 2)
})

test('blocks an unreadable PowerShell evaluator that names a forced push', () => {
  assert.equal(exitCodeFor('powershell -Command "Invoke-Expression \'git push --force origin main\'"'), 2)
})

test('blocks an unreadable payload piped into powershell that names git', () => {
  assert.equal(exitCodeFor('echo "git push --force origin main" | powershell -Command -'), 2)
})

test('blocks a git command piped into sh', () => {
  assert.equal(exitCodeFor('echo "git push --force origin main" | sh'), 2)
})

test('blocks a forced push with no refspec while main is checked out', () => {
  assert.equal(exitCodeOnBranch('git push --force origin', MAIN), 2)
})

test('blocks a forced push of HEAD while main is checked out', () => {
  assert.equal(exitCodeOnBranch('git push --force origin HEAD', MAIN), 2)
})

test('blocks a forced push of every branch', () => {
  assert.equal(exitCodeOnBranch('git push --all -f origin', FEATURE), 2)
})

test('allows a forced push with no refspec from a feature branch', () => {
  assert.equal(exitCodeOnBranch('git push --force origin', FEATURE), 0)
})

test('allows a forced push with lease from a feature branch', () => {
  assert.equal(exitCodeOnBranch('git push --force-with-lease origin', FEATURE), 0)
})

test('allows a forced push with no refspec from a detached HEAD', () => {
  assert.equal(exitCodeOnBranch('git push --force origin', DETACHED), 0)
})

test('allows git status inside powershell -Command', () => {
  assert.equal(exitCodeFor('powershell -Command "git status"'), 0)
})

test('allows an unreadable evaluator that names no git or delete', () => {
  assert.equal(exitCodeFor('powershell -Command "Invoke-Expression \'Get-Date\'"'), 0)
})

test('allows a cmd echo with an apostrophe', () => {
  assert.equal(exitCodeFor('cmd /c "echo don\'t"'), 0)
})

test('allows writing a git command string to a file', () => {
  assert.equal(exitCodeFor('echo "git push --force origin main" > notes.txt'), 0)
})

test('allows a PowerShell script file that names no git or delete', () => {
  assert.equal(exitCodeFor('powershell -ExecutionPolicy Bypass -File scripts/link-worktree-env.ps1 -Worktree .'), 0)
})

// Like exitCodeOnBranch, but the repo is a linked worktree: its .git is a file that points at a gitdir holding HEAD.
function exitCodeOnLinkedBranch(command, head) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'guard-linked-'))
  const gitDir = path.join(root, 'main-repo', 'worktrees', 'linked')
  fs.mkdirSync(gitDir, { recursive: true })
  fs.writeFileSync(path.join(gitDir, 'HEAD'), `${head}\n`)
  const worktree = path.join(root, 'linked')
  fs.mkdirSync(worktree)
  fs.writeFileSync(path.join(worktree, '.git'), `gitdir: ${gitDir}\n`)
  try {
    return exitCodeFor(command, worktree, worktree)
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
}

test('blocks a forced push to main from a linked worktree', () => {
  assert.equal(exitCodeOnLinkedBranch('git push --force origin', MAIN), 2)
})

test('allows a forced push from a linked worktree on a feature branch', () => {
  assert.equal(exitCodeOnLinkedBranch('git push --force origin', FEATURE), 0)
})

test('blocks a forced push through a glob refspec that covers main', () => {
  assert.equal(exitCodeOnBranch('git push --force origin refs/heads/*:refs/heads/*', FEATURE), 2)
})

test('blocks a forced push to main when an option value precedes the remote', () => {
  assert.equal(exitCodeOnBranch('git push -o ci --force origin', MAIN), 2)
})

test('blocks git piped into sh followed by a semicolon', () => {
  assert.equal(exitCodeFor('echo "git push --force origin main" | sh;'), 2)
})

test('blocks a PowerShell expression that builds git at run time', () => {
  assert.equal(exitCodeFor('powershell -Command "& (\'g\'+\'it\') push --force origin main"'), 2)
})

test('blocks a PowerShell .NET static call even when it names no git', () => {
  assert.equal(exitCodeFor('powershell -Command "[scriptblock]::Create(\'Get-Date\')"'), 2)
})

test('allows a PowerShell variable expression', () => {
  assert.equal(exitCodeFor('powershell -Command "$env:USERNAME"'), 0)
})

test('allows a quoted glob-looking string that is a whole word', () => {
  assert.equal(exitCodeFor('f(g("[role]"))'), 0)
})

test('blocks a live glob in a command word', () => {
  assert.equal(exitCodeFor('*.sh --help'), 2)
})

test('blocks an expansion inside a quoted word', () => {
  assert.equal(exitCodeFor('f(g("$HOME"))'), 2)
})

test('blocks a glob hidden between paired quotes in a shell wrapper', () => {
  // The inner shell sees `r[m] -rf ~` after the outer shell strips quotes.
  assert.equal(exitCodeFor('sh -c "r[m]"" -rf ~"'), 2)
})

test('blocks a glob glued to other text in a shell wrapper argument', () => {
  assert.equal(exitCodeFor('sh -c "r[m] -rf x"'), 2)
})

test('allows the test builtin as a command word', () => {
  assert.equal(exitCodeFor('[ -f x ] && cat x'), 0)
})

test('blocks a parameter expansion used as a command word', () => {
  assert.equal(exitCodeFor('${CMD} -rf x'), 2)
})

// False positives: an unresolved expansion in a wrapper argument is only a risk with a recursive delete.
test('allows an expansion in a wrapper argument when nothing can delete recursively', () => {
  assert.equal(exitCodeFor('powershell -ExecutionPolicy Bypass -File scripts\\link.ps1 -Worktree "$(pwd)"'), 0)
  assert.equal(exitCodeFor('timeout 60 npm --prefix "$(pwd)" run lint'), 0)
})

test('still blocks an expansion in a wrapper argument next to a recursive rm switch', () => {
  assert.equal(exitCodeFor('powershell -Command "$CMD -rf ~"'), 2)
  assert.equal(exitCodeFor('timeout 5 "$CMD" --recursive ~'), 2)
})

test('allows an escaped pipe inside a double-quoted grep pattern', () => {
  assert.equal(exitCodeFor('grep -n "a\\|\\$" guard-bash.test.mjs'), 0)
})

test('allows a wrapper expansion when the wrapped command only reads', () => {
  assert.equal(exitCodeFor('powershell -Command "Get-ChildItem $dir"'), 0)
})

test('blocks a wrapper expansion with a clustered recursive switch', () => {
  assert.equal(exitCodeFor('timeout 5 "$CMD" -rfiv ~'), 2)
})

test('blocks a wrapper expansion that runs PowerShell Remove-Item or cmd rd', () => {
  assert.equal(exitCodeFor('powershell -Command "Remove-Item -Recurse -Force $dir"'), 2)
  assert.equal(exitCodeFor('cmd /c "rd /s /q $dir"'), 2)
})

// Commit hooks: flags are read from decoded words, so message text is never a flag.
test('allows -n and --no-verify inside a commit message', () => {
  assert.equal(exitCodeFor('git commit -m "fix: drop -n alias"'), 0)
  assert.equal(exitCodeFor('git commit -m "docs: explain --no-verify is blocked"'), 0)
})

test('blocks --no-verify and -n flags on a commit', () => {
  assert.equal(exitCodeFor('git commit --no-verify -m "feat: x"'), 2)
  assert.equal(exitCodeFor('git commit -nm "feat: x"'), 2)
})

test('blocks --no-verify when the command word is quoted', () => {
  assert.equal(exitCodeFor('git "commit" --no-verify -m "feat: x"'), 2)
})

// Push: only a force push or + refspec whose destination is main or master is blocked.
test('allows a force-with-lease push to a branch whose name contains main', () => {
  assert.equal(exitCodeFor('git push --force-with-lease origin fix/main-menu-overflow'), 0)
})

test('allows deleting a branch whose name contains main', () => {
  assert.equal(exitCodeFor('git push origin --delete fix/main-menu'), 0)
})

test('blocks force pushes to main in each refspec form', () => {
  assert.equal(exitCodeFor('git push --force origin main'), 2)
  assert.equal(exitCodeFor('git push -f origin HEAD:refs/heads/main'), 2)
  assert.equal(exitCodeFor('git push -f origin +main'), 2)
})

test('allows a plain push to main', () => {
  assert.equal(exitCodeFor('git push origin main'), 0)
})

// Staging: only the paths given to git add are checked, not text elsewhere in the command.
test('allows staging a file whose name contains a key extension in the middle', () => {
  assert.equal(exitCodeFor('git add docs/adr/0003-api.key-rotation.md'), 0)
})

test('allows a commit whose message mentions .env', () => {
  assert.equal(exitCodeFor('git add docs/setup.md && git commit -m "docs: explain .env setup"'), 0)
})

test('allows staging an example env file', () => {
  assert.equal(exitCodeFor('git add .env.example'), 0)
})

test('blocks staging secrets, including forms that used to pass', () => {
  assert.equal(exitCodeFor('git add .env'), 2)
  assert.equal(exitCodeFor('git add ./.env'), 2)
  assert.equal(exitCodeFor('git add src/Web.Client/.env.local'), 2)
  assert.equal(exitCodeFor('git add .claude/settings.local.json'), 2)
  assert.equal(exitCodeFor('git add .claude/plans/notes.md'), 2)
})

test('blocks staging a secret alias or a local-only file in other case or with a trailing dot', () => {
  assert.equal(exitCodeFor('git add .env.'), 2)
  assert.equal(exitCodeFor('git add .CLAUDE/settings.local.json'), 2)
  assert.equal(exitCodeFor('git add .claude/settings.local.json.'), 2)
})

test('blocks staging a local-only file through an alternate stream, a trailing-dot folder, or a dot part', () => {
  assert.equal(exitCodeFor("git add '.claude/settings.local.json::$DATA'"), 2)
  assert.equal(exitCodeFor('git add .claude/plans./x.md'), 2)
  assert.equal(exitCodeFor('git add .claude/cache./x'), 2)
  assert.equal(exitCodeFor('git add .claude/./settings.local.json'), 2)
})

test('allows staging a file that only looks like a local-only file', () => {
  assert.equal(exitCodeFor('git add .claude/settings.local.json.bak'), 0)
})

// A temp project with a directory and one plain file, so the forced-add checks see real paths.
function exitCodeInFixture(command) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'guard-add-'))
  fs.mkdirSync(path.join(root, 'src'))
  fs.writeFileSync(path.join(root, 'plain.txt'), 'x')
  try {
    return exitCodeFor(command, root)
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
}

test('blocks a forced add that can reach gitignored secrets', () => {
  assert.equal(exitCodeInFixture('git add -f .'), 2)
  assert.equal(exitCodeInFixture('git add -f -A'), 2)
  assert.equal(exitCodeInFixture('git add -A -f'), 2)
  assert.equal(exitCodeInFixture('git add -f src/*.cs'), 2)
  assert.equal(exitCodeInFixture('git add -f src'), 2)
  assert.equal(exitCodeInFixture('git add -f missing.txt'), 2)
})

test('blocks the stage alias the same as add', () => {
  assert.equal(exitCodeFor('git stage -f .env'), 2)
  assert.equal(exitCodeFor('git stage .env'), 2)
  assert.equal(exitCodeInFixture('git stage -f .'), 2)
})

test('allows an unforced add of everything and a forced add of one plain file', () => {
  assert.equal(exitCodeInFixture('git add -A'), 0)
  assert.equal(exitCodeInFixture('git add .'), 0)
  assert.equal(exitCodeInFixture('git add -f plain.txt'), 0)
  assert.equal(exitCodeInFixture('git stage plain.txt'), 0)
})

test('blocks a forced add written with an abbreviated long option', () => {
  assert.equal(exitCodeInFixture('git add --fo .'), 2)
  assert.equal(exitCodeInFixture('git add --forc -A .'), 2)
  assert.equal(exitCodeInFixture('git stage --fo .'), 2)
  assert.equal(exitCodeInFixture('git add --al -f'), 2)
})

test('blocks a forced add that reads its pathspec from a file', () => {
  assert.equal(exitCodeInFixture('git add -f --pathspec-from-file=list.txt'), 2)
  assert.equal(exitCodeInFixture('git add -f --pathspec-from-file list.txt'), 2)
})

test('checks secret and local-only paths after resolving dot segments and doubled slashes', () => {
  assert.equal(exitCodeFor('git add .claude/hooks/../settings.local.json'), 2)
  assert.equal(exitCodeFor('git add .claude//settings.local.json'), 2)
  assert.equal(exitCodeFor('git add .claude/./plans/notes.md'), 2)
})

test('blocks an add whose flag or path is a shell expansion', () => {
  assert.equal(exitCodeInFixture('F=-f; git add $F .'), 2)
  assert.equal(exitCodeInFixture('git add "$FILE"'), 2)
})

test('blocks a forced add that runs under a cd, -C, or GIT_DIR, and allows an unforced one', () => {
  assert.equal(exitCodeInFixture('cd src && git add -f plain.txt'), 2)
  assert.equal(exitCodeInFixture('git -C src add -f plain.txt'), 2)
  assert.equal(exitCodeInFixture('GIT_DIR=src/.git git add -f plain.txt'), 2)
  assert.equal(exitCodeInFixture('cd src && git add plain.txt'), 0)
  assert.equal(exitCodeInFixture('git -C src add plain.txt'), 0)
})

test('resolves a forced add pathspec from the session directory, not the worktree root', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'guard-cwd-'))
  fs.writeFileSync(path.join(root, 'shared'), 'x')
  fs.mkdirSync(path.join(root, 'sub', 'shared'), { recursive: true })
  try {
    assert.equal(exitCodeFor('git add -f shared', root, path.join(root, 'sub')), 2)
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})

// Config: reads pass; writes to aliases or core.hookspath are blocked.
test('allows reading an alias', () => {
  assert.equal(exitCodeFor('git config --get alias.co'), 0)
})

test('blocks writing an alias or core.hookspath', () => {
  assert.equal(exitCodeFor('git config alias.co checkout'), 2)
  assert.equal(exitCodeFor('git config --unset core.hookspath'), 2)
})

// Wrapped commits: a shell wrapper around git commit is blocked, but unrelated pipelines are not.
test('blocks a commit run through sh -c', () => {
  assert.equal(exitCodeFor('sh -c "git commit --no-verify -m \'feat: x\'"'), 2)
})

test('allows a grep for xargs piped before a plain commit', () => {
  assert.equal(exitCodeFor('rg xargs src && git commit -m "fix: x"'), 0)
})

// An interpreter name passed as an argument is data, not a payload runner. Only the command the shell runs,
// or a wrapper in front of it, starts a payload.
test('allows an interpreter name passed as an argument next to recursive-rm text', () => {
  assert.equal(exitCodeFor('codegraph query find "rm -rf"'), 0)
  assert.equal(exitCodeFor('codegraph callers xargs -- "rm -rf"'), 0)
  assert.equal(exitCodeFor('grep -rn xargs docs && echo "rm -rf notes"'), 0)
  assert.equal(exitCodeFor('grep -n "sudo" docs && echo "rm -rf x"'), 0)
  assert.equal(exitCodeFor('echo sh -c "rm -rf notes"'), 0)
})

// A runner that is not a shell still runs its payload. docker exec, doas, pkexec, runuser, wsl and kubectl exec
// are prefix wrappers the reader does not model in full, so the scan covers them.
test('blocks a payload run by a runner that is not a shell', () => {
  assert.equal(exitCodeFor('docker exec app sh -c "rm -rf /data"'), 2)
  assert.equal(exitCodeFor('kubectl exec pod -- sh -c "rm -rf /data"'), 2)
  assert.equal(exitCodeFor('doas sh -c "rm -rf ~"'), 2)
  assert.equal(exitCodeFor('echo "rm -rf ~" | doas sh'), 2)
  assert.equal(exitCodeFor('doas rm -rf ~'), 2)
  assert.equal(exitCodeFor('pkexec rm -rf ~'), 2)
  assert.equal(exitCodeFor('runuser -u root -- sh -c "rm -rf ~"'), 2)
  assert.equal(exitCodeFor('wsl rm -rf ~'), 2)
})

test('blocks a delete after an append assignment or glued to env -S or --split-string', () => {
  assert.equal(exitCodeFor('FOO+=1 sudo rm -rf ~'), 2)
  assert.equal(exitCodeFor('{fd}>/dev/null sudo rm -rf ~'), 2)
  assert.equal(exitCodeFor('env -S"rm -rf ~"'), 2)
  assert.equal(exitCodeFor('env --split-string="rm -rf ~"'), 2)
})

test('blocks a cmd or PowerShell recursive delete written as literal text', () => {
  assert.equal(exitCodeFor('cmd /c "rd /s /q build"'), 2)
  assert.equal(exitCodeFor('cmd /c "rmdir /s build"'), 2)
  assert.equal(exitCodeFor('cmd /c "del/s/q build"'), 2)
  assert.equal(exitCodeFor('cmd /c "erase /s build"'), 2)
  assert.equal(exitCodeFor('powershell -Command "Remove-Item -Recurse build"'), 2)
  assert.equal(exitCodeFor('powershell -Command "Remove-Item -Path build -Recurse -Force"'), 2)
  assert.equal(exitCodeFor('powershell -Command "ri build -r"'), 2)
})

test('allows a cmd or PowerShell delete that is not recursive', () => {
  assert.equal(exitCodeFor('cmd /c "del build.log"'), 0)
  assert.equal(exitCodeFor('cmd /c "rd build"'), 0)
  assert.equal(exitCodeFor('powershell -Command "Remove-Item build\\old.txt"'), 0)
})

test('blocks a commit wrapped by a runner that is not a shell', () => {
  assert.equal(exitCodeFor('docker exec repo sh -c "git commit -m \'fix: x\'"'), 2)
  assert.equal(exitCodeFor('doas sh -c "git commit -m \'fix: x\'"'), 2)
  assert.equal(exitCodeFor('su -c "git commit -m \'fix: x\'"'), 2)
})


test('blocks a su or ssh payload that holds recursive-rm text, bare or behind a wrapper', () => {
  assert.equal(exitCodeFor('su -c "rm -rf src"'), 2)
  assert.equal(exitCodeFor('ssh host "rm -rf ~"'), 2)
  assert.equal(exitCodeFor('echo nice; su -c "rm -rf src"'), 2)
  assert.equal(exitCodeFor('env -S \'su -c "rm -rf src"\''), 2)
  assert.equal(exitCodeFor('sudo true; su -c "rm -rf src"'), 2)
  assert.equal(exitCodeFor('sudo su <<< "rm -rf src"'), 2)
  assert.equal(exitCodeFor('echo "rm -rf src" | nohup su'), 2)
  assert.equal(exitCodeFor("echo 'rm -rf src' | xargs -I{} sudo {}"), 2)
  assert.equal(exitCodeFor('nice -n 5 su <<< "rm -rf src"'), 2)
  assert.equal(exitCodeFor('FOO=1 sudo su <<< "rm -rf src"'), 2)
  assert.equal(exitCodeFor('echo "rm -rf src" | /usr/bin/sh'), 2)
})

// The reader does not model every wrapper option, so a payload behind an option value still counts.
test('blocks a payload behind a leading wrapper with option values or assignments', () => {
  assert.equal(exitCodeFor('timeout -s KILL 5 sh -c "rm -rf ~"'), 2)
  assert.equal(exitCodeFor('nice -n 5 bash -c "rm -rf ~"'), 2)
  assert.equal(exitCodeFor('FOO=1 sudo sh -c "rm -rf ~"'), 2)
  assert.equal(exitCodeFor('if sudo su <<< "rm -rf src"; then :; fi'), 2)
  assert.equal(exitCodeFor('env -S \'rm -rf ~\''), 2)
})

test('allows a git log whose grep or path names a shell word', () => {
  assert.equal(exitCodeFor('git log --oneline --grep=commit -- scripts/xargs'), 0)
})

test('blocks a plain commit wrapped in xargs', () => {
  assert.equal(exitCodeFor('xargs git commit -m "fix: x"'), 2)
})

test('blocks secrets staged through a command substitution or backticks', () => {
  assert.equal(exitCodeFor('git add $(echo .env)'), 2)
  assert.equal(exitCodeFor('git add "$(echo .env)"'), 2)
  assert.equal(exitCodeFor('git add `echo .env`'), 2)
})

test('blocks a force push to main with a clustered -f flag', () => {
  assert.equal(exitCodeFor('git push -fu origin main'), 2)
  assert.equal(exitCodeFor('git push -uf origin HEAD:main'), 2)
})

test('blocks a forced push to main with the remote omitted', () => {
  assert.equal(exitCodeFor('git push -f HEAD:main'), 2)
  assert.equal(exitCodeFor('git push --force HEAD:refs/heads/master'), 2)
})

test('blocks a + refspec from HEAD to main', () => {
  assert.equal(exitCodeFor('git push origin +HEAD:main'), 2)
})

test('blocks deleting main without force, and short -d deletes', () => {
  assert.equal(exitCodeFor('git push origin :main'), 2)
  assert.equal(exitCodeFor('git push origin :refs/heads/master'), 2)
  assert.equal(exitCodeFor('git push -d origin main'), 2)
})

test('allows deleting a feature branch and forcing a feature branch with the remote named', () => {
  assert.equal(exitCodeFor('git push origin :fix/65-example'), 0)
  assert.equal(exitCodeFor('git push -f origin HEAD:fix/65-example'), 0)
})

test('blocks long-option prefixes of a forcing or all-branch option', () => {
  assert.equal(exitCodeFor('git push --del origin main'), 2)
  assert.equal(exitCodeFor('git push --force-w origin HEAD:main'), 2)
  assert.equal(exitCodeFor('git push --mirr origin'), 2)
  assert.equal(exitCodeFor('git push --al -f origin'), 2)
})

test('blocks a bare colon refspec under force, and allows it without', () => {
  assert.equal(exitCodeFor('git push -f origin :'), 2)
  assert.equal(exitCodeFor('git push origin :'), 0)
})

test('reads a separate --recurse-submodules value as an argument, not as the remote', () => {
  assert.equal(exitCodeOnBranch('git push --recurse-submodules no -f origin', MAIN), 2)
  assert.equal(exitCodeOnBranch('git push --recurse-submodules no -f origin', FEATURE), 0)
})

test('blocks a push whose refspec or flag is a shell expansion', () => {
  assert.equal(exitCodeFor('git push -f origin $(echo main)'), 2)
  assert.equal(exitCodeFor('git push -f origin `echo main`'), 2)
  assert.equal(exitCodeFor('git push origin "$BRANCH"'), 2)
})

test('blocks a forcing push that a repo, config, env, or directory redirect moves off the session branch', () => {
  assert.equal(exitCodeFor('git -C ../main push -f origin'), 2)
  assert.equal(exitCodeFor('git -c push.default=matching push -f origin'), 2)
  assert.equal(exitCodeFor('GIT_DIR=../main/.git git push -f origin'), 2)
  assert.equal(exitCodeFor('cd ../main && git push -f origin'), 2)
  assert.equal(exitCodeFor('git -C ../main push origin main'), 0)
})

test('blocks a command nested too deeply to check', () => {
  let command = 'rm -rf ~'
  for (let k = 0; k < 8; k++) {
    command = `echo $(${command})`
  }
  assert.equal(exitCodeFor(command), 2)
})

test('blocks a commit hidden behind a reserved word', () => {
  assert.equal(exitCodeFor('if true; then git commit --no-verify -m "feat: x"; fi'), 2)
})

test('allows an expansion used as a redirect target', () => {
  assert.equal(exitCodeFor('node run.mjs < "$f"'), 0)
  assert.equal(exitCodeFor('echo ok > "$LOG_FILE"'), 0)
  assert.equal(exitCodeFor('for f in a b; do node x.mjs < "$f"; done'), 0)
})

test('allows a file descriptor redirect before a pipe', () => {
  assert.equal(exitCodeFor('ls -la "$DIR" 2>&1 | grep -i x'), 0)
})

test('blocks an expansion used as a command word after a redirect', () => {
  assert.equal(exitCodeFor('> "$LOG_FILE" $CMD'), 2)
})

test('blocks a recursive delete hidden in a command substitution after a redirect', () => {
  assert.equal(exitCodeFor('echo x > $(rm -rf ~)'), 2)
})

// Issue #63: a command name built by substitution or backticks hides rm and git from the checks.
test('blocks a command name built by a substitution or backticks', () => {
  assert.equal(exitCodeFor('$(echo rm) -rf ~/Documents'), 2)
  assert.equal(exitCodeFor('$(which git) commit --no-verify -m msg'), 2)
  assert.equal(exitCodeFor('`echo rm` -rf ~/Documents'), 2)
  assert.equal(exitCodeFor('`which git` push --force origin main'), 2)
})

test('names the expansion reason when the command name is built by a substitution', () => {
  const result = spawnSync(process.execPath, [guard], {
    input: JSON.stringify({ tool_input: { command: '$(echo rm) -rf ~/Documents' } }),
    encoding: 'utf8',
  })
  assert.equal(result.status, 2)
  assert.match(result.stderr, /command name built by expansion cannot be checked/)
})

test('blocks a substituted command name after a prefix wrapper, assignment, or keyword', () => {
  assert.equal(exitCodeFor('env $(echo rm) -rf ~'), 2)
  assert.equal(exitCodeFor('FOO=1 $(echo git) commit --no-verify -m "feat: x"'), 2)
  assert.equal(exitCodeFor('if $(echo rm) -rf ~; then :; fi'), 2)
})

test('allows a substitution that sets a variable or fills an argument', () => {
  assert.equal(exitCodeFor('x=$(git rev-parse HEAD) && echo "$x"'), 0)
  assert.equal(exitCodeFor('echo $(date)'), 0)
})

// A delete name counts only as a whole word, so a path that contains rm does not trip the wrapper check.
test('allows a worktree path with rm in its name when nothing can delete recursively', () => {
  assert.equal(
    exitCodeFor(
      'powershell -ExecutionPolicy Bypass -File scripts\\link-worktree-env.ps1 -Worktree "$(pwd)/.claude/worktrees/fix+63-shell-guard-misses-rm-and-git-run"',
    ),
    0,
  )
})

test('still blocks a delete command beside an expansion in a wrapper argument', () => {
  assert.equal(exitCodeFor('powershell -Command "$x; Remove-Item $d"'), 2)
  assert.equal(exitCodeFor('powershell -Command "$x; rm.exe $d"'), 2)
})

test('blocks a cmd switch glued to a delete name', () => {
  assert.equal(exitCodeFor('cmd /c rmdir/s $d'), 2)
  assert.equal(exitCodeFor('cmd /c del/s/q $d'), 2)
  assert.equal(exitCodeFor('cmd /c "rd/s/q $d"'), 2)
  assert.equal(exitCodeFor('cmd /c "rmdir /s $d"'), 2)
})

test('blocks a delete name with a leading dot', () => {
  assert.equal(exitCodeFor('powershell -Command ".\\rm.exe $d"'), 2)
})

test('blocks a brace expansion that builds a command name or a delete target', () => {
  assert.equal(exitCodeFor('{r,}m -rf ~/Documents'), 2)
  assert.equal(exitCodeFor('{rm,-rf,~/Documents}'), 2)
  assert.equal(exitCodeFor('rm -rf {~,x}'), 2)
})

test('allows braces that are literal words', () => {
  assert.equal(exitCodeFor('echo {a,b}'), 0)
  assert.equal(exitCodeFor('echo "{a,b}"'), 0)
})

test('blocks a substitution hidden in text fed to a shell', () => {
  assert.equal(exitCodeFor("echo '$(echo rm) -rf ~/Documents' | sh"), 2)
  assert.equal(exitCodeFor("sh <<< '$(echo rm) -rf ~/Documents'"), 2)
  assert.equal(exitCodeFor('source <(echo $(echo rm) -rf ~/Documents)'), 2)
})

test('blocks a delete run through watch or coproc, with or without a substitution', () => {
  assert.equal(exitCodeFor('watch $(echo rm) -rf ~/Documents'), 2)
  assert.equal(exitCodeFor('watch rm -rf ~/Documents'), 2)
  assert.equal(exitCodeFor('coproc rm -rf ~/Documents'), 2)
})

// Here-documents: a quoted delimiter makes the body literal data for a data consumer, so a commit message can carry
// backtick-led lines. A body given to a shell, a pipe, or an unquoted delimiter (bash expands it) is still scanned.
test('allows a commit message with a backtick-led line in a quoted heredoc', () => {
  assert.equal(exitCodeFor("echo \"$(cat <<'EOF'\nfeat: x\n\n`npm test` passes\nEOF\n)\""), 0)
  assert.equal(exitCodeFor("git commit -F - <<'EOF'\nfeat: x\n\n`npm test` passes\nEOF"), 0)
})

test('blocks a backtick line in an unquoted heredoc, which bash expands', () => {
  assert.equal(exitCodeFor('cat <<EOF\n`npm test` passes\nEOF'), 2)
})

test('blocks a quoted heredoc whose body a shell or a pipe runs', () => {
  assert.equal(exitCodeFor("sh <<'EOF'\n$(echo rm) -rf ~/Documents\nEOF"), 2)
  assert.equal(exitCodeFor("cat <<'EOF' | sh\n$(echo rm) -rf ~/Documents\nEOF"), 2)
})

// Accepted gap: a quoted heredoc body redirected to a file is not scanned, so a later command can run it unchecked.
test('allows a heredoc body redirected to a file (accepted gap)', () => {
  assert.equal(exitCodeFor("cat <<'EOF' > out.sh\n$(echo rm) -rf ~/Documents\nEOF"), 0)
})

test('allows a literal heredoc body with $ and a pipe on a later line, and still checks what follows', () => {
  assert.equal(exitCodeFor("cat <<'EOF' > Program.cs\nConsole.WriteLine($\"x\")\nEOF\ndotnet run 2>&1 | tail -30"), 0)
  assert.equal(exitCodeFor("cat <<'EOF'\nConsole.WriteLine($\"x\")\nEOF\necho done"), 0)
  assert.equal(exitCodeFor("cat <<'EOF' > Program.cs\nConsole.WriteLine($\"x\")\nEOF\nrm -rf ~/Documents"), 2)
})

test('still blocks a pipe on the heredoc line, including a continued line', () => {
  assert.equal(exitCodeFor("cat <<'EOF' | sh\n$(echo rm) -rf ~/Documents\nEOF"), 2)
  assert.equal(exitCodeFor("cat <<'EOF' \\\n| sh\n$(echo rm) -rf ~/Documents\nEOF"), 2)
})

test('still checks commands after a skipped heredoc body', () => {
  assert.equal(exitCodeFor("cat <<'EOF'\nnothing here\nEOF\nrm -rf ~/Documents"), 2)
  assert.equal(exitCodeFor("cat <<'EOF'; rm -rf ~/Documents\nbody\nEOF"), 2)
  assert.equal(exitCodeFor('echo "$(cat <<\'EOF\'\nfeat: x\nEOF\n)" && rm -rf ~/Documents'), 2)
  assert.equal(exitCodeFor("cat <<-'EOF'\n\tbody\n\tEOF\nrm -rf ~/Documents"), 2)
})

test('blocks a dependency change while node_modules is a junction', () => {
  assert.equal(exitCodeInWorktree('npm --prefix src/Web.Client install lodash', true), 2)
  assert.equal(exitCodeInWorktree('npm --prefix src/Web.Client install', true), 2)
  assert.equal(exitCodeInWorktree('npm --prefix src/Web.Client uninstall lodash', true), 2)
  assert.equal(exitCodeInWorktree('npm --prefix src/Web.Client ci', true), 2)
})

test('allows npm scripts while node_modules is a junction', () => {
  assert.equal(exitCodeInWorktree('npm --prefix src/Web.Client run typecheck', true), 0)
  assert.equal(exitCodeInWorktree('npm --prefix src/Web.Client test', true), 0)
})

test('allows a dependency change when node_modules is a real folder', () => {
  assert.equal(exitCodeInWorktree('npm --prefix src/Web.Client install lodash', false), 0)
})

test('does not read a dependency change from a word inside a script name or argument', () => {
  assert.equal(exitCodeInWorktree('npm run remove-unused', true), 0)
  assert.equal(exitCodeInWorktree('npm run check -- update', true), 0)
})

test('blocks a dependency change that targets another folder', () => {
  assert.equal(exitCodeInWorktree('npm --prefix ../other-worktree/src/Web.Client install lodash', false), 2)
  assert.equal(exitCodeInWorktree('npm --prefix=/tmp/elsewhere install lodash', false), 2)
})

test('blocks a dependency change after a cd', () => {
  assert.equal(exitCodeInWorktree('cd src/Web.Client && npm install lodash', false), 2)
})

// Mirrors a live worktree session: CLAUDE_PROJECT_DIR is the main checkout, and the hook input's cwd is the linked
// worktree. `command` is a function of (worktree root, main checkout). `linked` makes the worktree's client
// node_modules a junction into the main checkout.
function exitCodeInSessionWorktree(command, linked) {
  const main = fs.mkdtempSync(path.join(os.tmpdir(), 'guard-main-'))
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'guard-session-'))
  fs.writeFileSync(path.join(root, '.git'), 'gitdir: ../main/.git/worktrees/session\n')
  const client = path.join(root, 'src', 'Web.Client')
  fs.mkdirSync(client, { recursive: true })
  const modules = path.join(client, 'node_modules')
  if (linked) {
    const shared = path.join(main, 'node_modules')
    fs.mkdirSync(shared)
    fs.symlinkSync(shared, modules, 'junction')
  } else {
    fs.mkdirSync(modules)
  }
  try {
    return exitCodeFor(command(root, main), main, root)
  } finally {
    if (linked) {
      fs.rmdirSync(modules)
    }
    fs.rmSync(main, { recursive: true, force: true })
    fs.rmSync(root, { recursive: true, force: true })
  }
}

test('allows a dependency change in the session worktree with or without a cd to its root', () => {
  assert.equal(exitCodeInSessionWorktree((root) => `cd "${root}" && npm --prefix src/Web.Client install lodash`, false), 0)
  assert.equal(exitCodeInSessionWorktree((root) => `cd "${root}" && npm install lodash`, false), 0)
  assert.equal(exitCodeInSessionWorktree(() => 'npm --prefix src/Web.Client install lodash', false), 0)
})

test('blocks a dependency change in the session worktree while its node_modules is a junction', () => {
  assert.equal(exitCodeInSessionWorktree((root) => `cd "${root}" && npm --prefix src/Web.Client install lodash`, true), 2)
  assert.equal(exitCodeInSessionWorktree(() => 'npm --prefix src/Web.Client install lodash', true), 2)
})

test('blocks a cd to the main checkout, or a dependency change that targets it, from a session worktree', () => {
  assert.equal(exitCodeInSessionWorktree((root, main) => `cd "${main}" && npm --prefix src/Web.Client install lodash`, false), 2)
  assert.equal(exitCodeInSessionWorktree((root, main) => `npm --prefix "${main}" install lodash`, false), 2)
  assert.equal(exitCodeInSessionWorktree((root) => `cd "${root}/src" && npm --prefix src/Web.Client install lodash`, false), 2)
})

test('blocks a backslash-escaped cd, or an escaped or dot-escaped --prefix, that bash resolves outside the worktree', () => {
  assert.equal(exitCodeInSessionWorktree((root, main) => `\\cd "${main}" && npm --prefix src/Web.Client install lodash`, false), 2)
  assert.equal(exitCodeInSessionWorktree((root, main) => `npm \\--prefix=${main}/src/Web.Client install lodash`, false), 2)
  assert.equal(exitCodeInSessionWorktree(() => 'npm \\--prefix=/tmp install lodash', false), 2)
  assert.equal(exitCodeInSessionWorktree(() => 'npm --prefix .\\.//.\\.//.\\. install lodash', false), 2)
})

test('blocks a --prefix that follows the subcommand and points outside the worktree', () => {
  assert.equal(exitCodeInSessionWorktree((root, main) => `npm install lodash --prefix "${main}"`, false), 2)
})

// Git Bash spelling of a Windows path: C:\a\b becomes /c/a/b.
const gitBash = (winPath) => `/${winPath[0].toLowerCase()}${winPath.slice(2).replace(/\\/g, '/')}`

test('allows Git Bash /c/ paths that point at the session worktree, and blocks ones outside it', () => {
  assert.equal(exitCodeInSessionWorktree((root) => `cd "${gitBash(root)}" && npm --prefix src/Web.Client install lodash`, false), 0)
  assert.equal(exitCodeInSessionWorktree((root) => `npm --prefix ${gitBash(root)}/src/Web.Client install lodash`, false), 0)
  assert.equal(exitCodeInSessionWorktree((_root, main) => `npm --prefix ${gitBash(main)}/src/Web.Client install lodash`, false), 2)
})

test('a linked node_modules in the web client does not block a dependency change in another folder', () => {
  assert.equal(exitCodeInSessionWorktree(() => 'npm --prefix tests/e2e install lodash', true), 0)
})

test('a cd after the dependency change does not move it', () => {
  assert.equal(exitCodeInSessionWorktree(() => 'npm --prefix src/Web.Client install lodash && cd /tmp', false), 0)
})

test('allows a dependency change after a cd to the worktree root itself', () => {
  assert.equal(exitCodeInWorktree((root) => `cd "${root}" && npm --prefix src/Web.Client install lodash`, false), 0)
  assert.equal(exitCodeInWorktree((root) => `cd "${root}" && npm install lodash`, false), 0)
})

test('blocks a dependency change after a cd to the root while node_modules is a junction', () => {
  assert.equal(exitCodeInWorktree((root) => `cd "${root}" && npm --prefix src/Web.Client install lodash`, true), 2)
})

test('blocks a dependency change after a cd that is not exactly the worktree root', () => {
  assert.equal(exitCodeInWorktree((root) => `cd "${root}/src" && npm --prefix src/Web.Client install lodash`, false), 2)
  assert.equal(exitCodeInWorktree((root) => `cd ${root}/.. && npm install lodash`, false), 2)
  assert.equal(exitCodeInWorktree((root) => `cd "${root}" && pushd /tmp && npm install lodash`, false), 2)
  assert.equal(exitCodeInWorktree((root) => `cd "${root}" && cd /tmp && npm install lodash`, false), 2)
  assert.equal(exitCodeInWorktree((root) => `cd "${root}" && popd && npm install lodash`, false), 2)
  assert.equal(exitCodeInWorktree(() => 'cd && npm install lodash', false), 2)
  assert.equal(exitCodeInWorktree(() => 'cd ~ && npm install lodash', false), 2)
})

test('allows a backtick inside single quotes next to an rm', () => {
  assert.equal(exitCodeFor("rm -f build.log && echo '`date`'"), 0)
})

test('blocks an expansion inside an rm argument', () => {
  assert.equal(exitCodeFor('rm -f "$TARGET"'), 2)
})

test('blocks MSBuild property switches on every dotnet verb', () => {
  for (const command of [
    'dotnet build tydee.slnx -p:PreBuildEvent=calc',
    'dotnet build tydee.slnx /p:X=1',
    'dotnet test tydee.slnx -property:X=1',
    'dotnet run --project src/Web.Api /property:X=1',
    'dotnet restore tydee.slnx -p:X=1',
  ]) {
    assert.equal(exitCodeFor(command), 2, command)
  }
})

test('blocks MSBuild logger switches on dotnet build', () => {
  for (const command of [
    'dotnet build tydee.slnx -logger:FileLogger,Foo',
    'dotnet build tydee.slnx -l:FileLogger',
    'dotnet build tydee.slnx -dl:FileLogger',
  ]) {
    assert.equal(exitCodeFor(command), 2, command)
  }
})

test('blocks test adapter, logger, and settings switches on dotnet test', () => {
  for (const command of [
    'dotnet test tydee.slnx --test-adapter-path x',
    'dotnet test tydee.slnx --logger=trx',
    'dotnet test tydee.slnx --logger trx',
    'dotnet test tydee.slnx -l trx',
    'dotnet test tydee.slnx -s x.runsettings',
    'dotnet test tydee.slnx --settings x.runsettings',
  ]) {
    assert.equal(exitCodeFor(command), 2, command)
  }
})

test('blocks compose down or rm with volumes, through global options and the legacy binary', () => {
  for (const command of [
    'docker compose down -v',
    'docker compose down --volumes',
    'docker compose down -t 5 -v',
    'docker compose -p x down -v',
    'docker --context default compose down -v',
    'docker-compose down -v',
    'docker compose rm -v',
  ]) {
    assert.equal(exitCodeFor(command), 2, command)
  }
})

test('blocks docker volume rm', () => {
  assert.equal(exitCodeFor('docker volume rm tydee_postgres-data'), 2)
})

test('blocks the same forms when joined to other commands', () => {
  for (const command of [
    'dotnet build tydee.slnx && dotnet build -p:X=y',
    'echo x; docker compose down -v',
  ]) {
    assert.equal(exitCodeFor(command), 2, command)
  }
})

test('blocks the same forms inside powershell, pwsh, and cmd wrappers', () => {
  for (const command of [
    'powershell -Command "dotnet build tydee.slnx -p:X=y"',
    'pwsh -c "docker compose down -v"',
    'cmd /c "dotnet test tydee.slnx --logger trx"',
    'cmd /c "docker volume rm data"',
    `powershell -Command "Start-Process dotnet -ArgumentList 'build','-p:A=B'"`,
  ]) {
    assert.equal(exitCodeFor(command), 2, command)
  }
})

test('blocks the same forms nested in sh -c, env, and timeout', () => {
  for (const command of [
    'sh -c "dotnet build -p:A=B"',
    'env FOO=1 dotnet build -p:A=B',
    'timeout 60 dotnet build -p:A=B',
  ]) {
    assert.equal(exitCodeFor(command), 2, command)
  }
})

test('allows the bare dotnet forms this repo uses', () => {
  for (const command of [
    'dotnet build tydee.slnx',
    'dotnet test tydee.slnx',
    'dotnet test tydee.slnx --filter FullyQualifiedName~CreateIncomeCommandHandlerTests',
    'dotnet run --project src/Web.Api',
    'dotnet restore tydee.slnx',
    'dotnet ef migrations add AddX -p src/Infrastructure -s src/Web.Api',
  ]) {
    assert.equal(exitCodeFor(command), 0, command)
  }
})

test('allows compose up and down without volumes, and docker volume ls', () => {
  for (const command of [
    'docker compose up -d postgres',
    'docker compose down',
    'docker compose down --remove-orphans',
    'docker compose down -t 5',
    'docker compose logs -f',
    'docker volume ls',
  ]) {
    assert.equal(exitCodeFor(command), 0, command)
  }
})

test('allows the same text when no dotnet or docker command runs it', () => {
  for (const command of [
    'echo "dotnet build -p:A=B"',
    'echo docker compose down -v',
    'git commit -m "docs: explain dotnet build -p:A=B"',
    'powershell -ExecutionPolicy Bypass -File scripts/link-worktree-env.ps1 -Worktree ../x',
  ]) {
    assert.equal(exitCodeFor(command), 0, command)
  }
})

test('blocks bare MSBuild switches whose value is the next word', () => {
  for (const command of [
    'dotnet build tydee.slnx -p PreBuildEvent=calc',
    'dotnet test tydee.slnx --filter FullyQualifiedName~X -p PreBuildEvent=calc',
    'dotnet build tydee.slnx --property X=1',
    'dotnet build tydee.slnx -l FileLogger',
  ]) {
    assert.equal(exitCodeFor(command), 2, command)
  }
})

test('blocks slash-style test adapter and settings switches', () => {
  for (const command of [
    'dotnet vstest x.dll /TestAdapterPath:C:/x',
    'dotnet test tydee.slnx /settings:x.runsettings',
  ]) {
    assert.equal(exitCodeFor(command), 2, command)
  }
})

test('blocks docker volume remove, volume prune, and system prune with volumes', () => {
  for (const command of [
    'docker volume remove tydee_postgres-data',
    'docker volume prune -f',
    'docker system prune --volumes',
    'docker system prune -af --volumes',
  ]) {
    assert.equal(exitCodeFor(command), 2, command)
  }
})

test('blocks dotnet and docker arguments that use shell expansion', () => {
  for (const command of [
    "dotnet build tydee.slnx $'-p:X=1'",
    'dotnet build tydee.slnx {-p:X=1,}',
    'dotnet build tydee.slnx $(printf -- -p:X=1)',
    'docker compose down $(echo -v)',
  ]) {
    assert.equal(exitCodeFor(command), 2, command)
  }
})

test('blocks the same forms behind a command name the guard cannot resolve', () => {
  for (const command of ['$DN build -p:X=1', '$(which dotnet) build -p X=1']) {
    assert.equal(exitCodeFor(command), 2, command)
  }
})

test('blocks the same forms behind prefix wrappers that take option values', () => {
  for (const command of ['env -u FOO dotnet build -p:X=1', 'timeout -s KILL 60 dotnet build -p:X=1']) {
    assert.equal(exitCodeFor(command), 2, command)
  }
})

test('allows dotnet ef with -p and -s, including inside powershell', () => {
  for (const command of [
    'dotnet ef database update -p src/Infrastructure -s src/Web.Api',
    'powershell -Command "dotnet ef database update -p src/Infrastructure -s src/Web.Api"',
  ]) {
    assert.equal(exitCodeFor(command), 0, command)
  }
})

test('allows docker commands that keep volumes, and brace-formatted output', () => {
  for (const command of ['docker system prune -af', "docker ps --format '{{.Names}}'"]) {
    assert.equal(exitCodeFor(command), 0, command)
  }
})

test('allows a commit message that mentions -p', () => {
  assert.equal(exitCodeFor('git commit -m "fix: drop -p flag"'), 0)
})
