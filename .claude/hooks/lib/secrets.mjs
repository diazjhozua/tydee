// Secret and local-only file rules shared by guard-write and guard-bash.

// Windows keeps alternate data streams (`name::$DATA`) and drops trailing dots and spaces when
// it writes a name, so `.env.` and `.env ` both reach the real `.env`. Match the stored name.
function storedName(name) {
  return name.replace(/:.*$/, '').replace(/[. ]+$/, '')
}

// Real secrets: .env files (but not .env.example, .env.template, .env.sample), key and
// certificate files, and the development API settings.
export function isSecretBasename(rawBase) {
  const base = storedName(rawBase)
  if (/^\.env(\..+)?$/i.test(base) && !/\.(example|template|sample)$/i.test(base)) {
    return true
  }
  if (/\.(pfx|pem|key)$/i.test(base)) {
    return true
  }
  return /^appsettings\.Development\.json$/i.test(base) || /^appsettings\..+\.local\.json$/i.test(base)
}

// Local-only Claude files that are never committed (see CLAUDE.md). Each path part is matched
// as Windows stores it: a `.` part is the same folder, and a trailing dot or alternate stream is
// ignored. Matching ignores case.
export function isLocalOnlyPath(normalizedPath) {
  const stored = normalizedPath
    .split('/')
    .filter((part) => part !== '.')
    .map(storedName)
    .join('/')
  return /(^|\/)\.claude\/(settings\.local\.json$|plans\/|cache\/)/i.test(stored)
}
