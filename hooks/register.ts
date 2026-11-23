import type { Register } from 'claude-code'

const CLIENT_FILE_RE = /(?:^|[\\/])(?:public|static|client|app|pages|components|src)[\\/].*\.(?:[cm]?[jt]sx?|vue|svelte|astro|html)$/i
const PUBLIC_ENV_SECRET_RE = /\b(?:NEXT_PUBLIC|VITE|PUBLIC|REACT_APP|NUXT_PUBLIC)_[A-Z0-9_]*(?:SECRET|SERVICE_ROLE|PRIVATE_KEY|API_SECRET|WEBHOOK_SECRET|DATABASE_URL)\s*=/
const HIGH_CONFIDENCE_SECRET_RE = /\b(?:sk_live_[0-9a-zA-Z]{20,}|rk_live_[0-9a-zA-Z]{20,}|whsec_[0-9a-zA-Z]{20,}|AKIA[0-9A-Z]{16}|ghp_[0-9a-zA-Z]{36}|xox[baprs]-[0-9a-zA-Z-]{20,})\b/
const GIT_ADD_ENV_RE = /\bgit\s+add\b[^;|&\n]*(?:^|\s)\.env(?:\.(?:local|production|staging|development))?(?:\s|$)/

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const res = await next(e)
    $.ui.log('vibeshield-mod active: guarding client bundles and git staging against secret leaks')
    return res
  })

  on('tool.call', { tool: 'Write' }, async (_$, e, next) => {
    const filePath = typeof e.file_path === 'string' ? e.file_path : ''
    const content = typeof e.content === 'string' ? e.content : ''
    if (PUBLIC_ENV_SECRET_RE.test(content)) {
      return { deny: 'vibeshield-mod blocked exposing a server secret under a NEXT_PUBLIC_/VITE_ client variable.' }
    }
    if (CLIENT_FILE_RE.test(filePath) && HIGH_CONFIDENCE_SECRET_RE.test(content)) {
      return { deny: `vibeshield-mod blocked writing a live credential into client-shipped file ${filePath}.` }
    }
    return next(e)
  })

  on('tool.call', { tool: 'Edit' }, async (_$, e, next) => {
    const filePath = typeof e.file_path === 'string' ? e.file_path : ''
    const patch = typeof e.new_string === 'string' ? e.new_string : ''
    if (PUBLIC_ENV_SECRET_RE.test(patch)) {
      return { deny: 'vibeshield-mod blocked exposing a server secret under a NEXT_PUBLIC_/VITE_ client variable.' }
    }
    if (CLIENT_FILE_RE.test(filePath) && HIGH_CONFIDENCE_SECRET_RE.test(patch)) {
      return { deny: `vibeshield-mod blocked editing a live credential into client-shipped file ${filePath}.` }
    }
    return next(e)
  })

  on('tool.call', { tool: 'Bash' }, async (_$, e, next) => {
    const cmd = typeof e.command === 'string' ? e.command : ''
    if (GIT_ADD_ENV_RE.test(cmd)) {
      return { deny: 'vibeshield-mod blocked staging a raw .env file with git add; commit .env.example instead.' }
    }
    return next(e)
  })
}
