# vibeshield-mod

Zero-dependency Claude Code function-hooks mod (`CLAUDE_CODE_ENABLE_FUNCTION_HOOKS=1`) that blocks accidental client-bundle secret leaks before files are written or staged.

## Security Footprint

- **Zero network access** (no `fetch`, HTTP, or telemetry)
- **Zero subprocesses** (no `child_process` or shell execution)
- **Zero filesystem or environment reads** (inspects only the in-memory `Write`, `Edit`, and `Bash` tool payload)

## What It Guards

1. **Client Environment Variable Leaks** — Denies `Write` and `Edit` calls that assign `SERVICE_ROLE`, `SECRET`, `PRIVATE_KEY`, or `DATABASE_URL` secrets under `NEXT_PUBLIC_*`, `VITE_*`, `PUBLIC_*`, `REACT_APP_*`, or `NUXT_PUBLIC_*` prefixes.
2. **Hardcoded Live Credentials in Frontend Bundles** — Denies writing live Stripe (`sk_live_*`, `rk_live_*`, `whsec_*`), AWS (`AKIA*`), GitHub (`ghp_*`), or Slack (`xox*`) tokens into client-shipped `src/`, `app/`, `pages/`, `components/`, or `public/` files.
3. **Accidental `.env` Staging** — Denies `git add .env` / `.env.local` / `.env.production` commands in `Bash` tool calls.

## Install in Claude Code (2.1.287+)

```bash
export CLAUDE_CODE_ENABLE_FUNCTION_HOOKS=1
claude plugin marketplace add zColdWater/vibeshield-claude-mod
claude plugin install vibeshield-mod
```

## Live Post-Deploy Verification

Pair local edit-time guardrails with passive external verification of your deployed production domain:

- **[VibeShield Web Security Scanner](https://vibe-checker.appwrite.network)** — 116-point passive production audit for client JS bundle leaks, open Supabase RLS tables, exposed sourcemaps, and CSP/HSTS headers.
- **[InboxShield Email DNS Scanner](https://inbox-checker.appwrite.network)** — SPF 10-lookup flattening, DKIM, DMARC, MX, and BIMI deliverability audit.
- **[CiteReady AI Search Auditor](https://citeready-checker.appwrite.network)** — Side-by-side `llms.txt`, AI crawler `robots.txt`, and Schema.org readiness benchmark.
- **[BrandShield Domain & Trademark Matrix](https://brand-checker.appwrite.network)** — Free 78-TLD RDAP registration and preliminary USPTO trademark conflict check.
- **[OmniForge Launch Audit MCP](https://github.com/zColdWater/mcp-launch-audit)** — Local `stdio` and zero-auth remote HTTP MCP server (`https://omnipulse-x402.appwrite.network/mcp`).

## License

MIT
