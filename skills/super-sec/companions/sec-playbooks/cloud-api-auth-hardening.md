# Playbook 2: Cloud, API, Better Auth & Supabase RLS Hardening

**Engines:** `engines/better-auth-sec/SKILL.md`, `engines/appsec-audit/skills/api-audit/SKILL.md`, `engines/appsec-audit/skills/iam-audit/SKILL.md`, `engines/appsec-audit/skills/cloud-audit/SKILL.md`, `engines/appsec-audit/skills/container-audit/SKILL.md`, `engines/appsec-audit/skills/cicd-security/SKILL.md`, `engines/appsec-audit/skills/dependency-audit/SKILL.md`

## Workflow
1. **Authentication & Session Boundaries (`better-auth-sec/SKILL.md`):**
   - Enforce `httpOnly`, `Secure`, `SameSite=Lax|Strict` cookies; never return long-lived secrets or `service_role` keys to browser bundles.
   - Verify CSRF protection, state/PKCE checks on OAuth callbacks, rate-limiting on `/login`, `/reset-password`, and OTP verification endpoints.
2. **Supabase & Postgres Row-Level Security (`RLS`):**
   - Confirm `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` on every public schema table.
   - Audit every `CREATE POLICY` for `auth.uid() = user_id` / tenant isolation (`WITH CHECK` as well as `USING`). Never grant `USING (true)` on write policies or expose `SECURITY DEFINER` RPCs without `SET search_path = public` and caller checks.
3. **API Authorization & Transport (`api-audit/SKILL.md`):**
   - Eliminate IDOR/BOLA: authorize resource ownership on every handler using server session context, never trusting client `userId` / `orgId` body fields alone.
   - Block CORS wildcard (`Access-Control-Allow-Origin: *`) combined with `Access-Control-Allow-Credentials: true`.
   - Enforce SSRF protections on user-supplied URLs (block RFC1918, `127.0.0.1`, `169.254.169.254`, IPv6 ULA, and redirects).
4. **Containers, Cloud IAM & CI/CD (`container-audit`, `iam-audit`, `cicd-security`):**
   - Run containers as non-root (`USER app`), drop Linux capabilities, avoid `chmod 777` and Docker socket mounts.
   - Apply least-privilege IAM, OIDC short-lived cloud tokens in GitHub Actions, and pin third-party GitHub Actions to full 40-char commit SHAs.

## Output Gate
- List protected vs. unprotected routes/tables in an authorization matrix, plus concrete SQL/middleware patches and CI workflow pins.
