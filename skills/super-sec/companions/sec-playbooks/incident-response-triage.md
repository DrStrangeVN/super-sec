# Playbook 5: Incident Response, Log Forensics, Threat Hunting & CVSS Triage

**Engines:** `engines/cybersec-pro/skills/07-incident-response/SKILL.md`, `engines/cybersec-pro/skills/12-log-analysis/SKILL.md`, `engines/cybersec-pro/skills/06-threat-hunting/SKILL.md`, `engines/cybersec-pro/skills/15-blue-team-defense/SKILL.md`, `engines/appsec-audit/skills/finding-triage/SKILL.md`, `engines/appsec-audit/skills/siem-detection/SKILL.md`, `engines/trailofbits-sec/plugins/cvss-scoring/skills/cvss-scoring/SKILL.md`

## Workflow
1. **Preserve Evidence Before Destroying State (`07-incident-response`):**
   - Capture volatile timeline first: auth logs, nginx/cloudflare access logs, bash/zsh history, cron/LaunchAgents/systemd units, running processes (`ps aux`), open sockets (`lsof -i`), and suspicious commits (`git log --stat`).
2. **Trace Entry Vector & Blast Radius (`12-log-analysis`, `06-threat-hunting`):**
   - Correlate timestamps across IAM, DB, webhook, CI/CD, and OS logs to establish initial access, lateral movement, persistence mechanisms, and whether data/secrets were read or exfiltrated.
3. **Contain & Rotate Credentials:**
   - Revoke & rotate every exposed API key, DB password, JWT signing secret, SSH key, OAuth refresh token, and session store (`super-sec-audit` across affected repos).
   - Remove unauthorized SSH keys, webhooks, GitHub deploy keys, OAuth apps, and scheduled tasks.
4. **Score & Report (`cvss-scoring`, `finding-triage`, `siem-detection`):**
   - Assign CVSS v3.1/v4.0 base scores, produce deterministic detection rules (Sigma/log queries) to catch recurrence, and ship a prioritized remediation tracker.

## Output Gate
- Chronological IOC timeline, confirmed vs. unconfirmed blast radius, rotated credential checklist, and verified containment state.
