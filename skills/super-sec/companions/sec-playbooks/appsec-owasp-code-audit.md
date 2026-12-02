# Playbook 1: Static SAST Audit, Secrets Scan & Differential PR Review

**Engines:** `engines/vibe-shield/SKILL.md`, `engines/trailofbits-sec/plugins/audit-context-building/skills/audit-context-building/SKILL.md`, `engines/trailofbits-sec/plugins/differential-review/skills/differential-review/SKILL.md`, `engines/trailofbits-sec/plugins/entry-point-analyzer/skills/entry-point-analyzer/SKILL.md`, `engines/appsec-audit/skills/owasp-audit/SKILL.md`, `engines/appsec-audit/skills/secrets-audit/SKILL.md`, `engines/appsec-audit/skills/crypto-audit/SKILL.md`

## Workflow
1. **Baseline Automated Scan:** Always start with:
   ```bash
   super-sec-audit /path/to/repo --fix-hints
   super-sec-audit /path/to/repo --sarif > findings.sarif
   ```
   Wait for exit status (`--fail-on-high` returns exit 2 on `CRITICAL`/`HIGH` findings).
2. **Entry-Point Mapping:** Trace all HTTP routes, RPC handlers, GraphQL resolvers, CLI flags, webhook receivers, and file parsers (`trailofbits-sec/.../entry-point-analyzer/SKILL.md`).
3. **Sinks & Dataflow Verification:**
   - **SQLi / NoSQLi:** Reject template-literal interpolation (`SELECT ... ${id}`), require parameterized queries / prepared bindings.
   - **XSS / DOM:** Reject raw `.innerHTML =`, `dangerouslySetInnerHTML`, `javascript:` URIs without strict sanitizer (`DOMPurify` + URL scheme allowlist).
   - **RCE / Command Injection:** Never pass user-controlled strings to `exec()`/`execSync()`/`eval()`; use `execFile()`/`spawn()` with `shell: false` and explicit argument arrays.
   - **Crypto:** Reject ECB mode, static IVs, SHA-1/MD5 for passwords, `Math.random()` for tokens, and `rejectUnauthorized: false`.
4. **Differential PR Review:** For PR diffs, inspect removed guards, relaxed auth middleware, newly exposed routes, and lockfile dependency drift (`differential-review/SKILL.md`).
5. **Pre-Commit Hygiene:** Strip `.env` files, private PEM keys, Supabase `service_role`, Stripe live keys, GitHub PATs, and DB URLs with embedded passwords; rotate any credential ever committed to git history immediately.

## Output Gate
- Every finding cites exact `<file>:<line>`, severity (`CRITICAL`/`HIGH`/`MEDIUM`), exploitability path, and a copy-paste remediation diff.
- Re-run `super-sec-audit <repo> --fail-on-high` after patching to confirm zero `CRITICAL`/`HIGH` findings remain.
