---
name: super-sec
description: Unified AppSec Audit, Secret Scanner (super-sec-audit), OWASP/API/Auth RLS Hardening, Authorized Red-Team/Kali Pentest, AI/LLM Security, and Incident Triage Hub.
---

# super-sec

One security engineering & audit hub covering **Static SAST & Secret Scanning (`super-sec-audit`, 18 rules + SARIF v2.1.0)**, **API / Auth / Cloud RLS Hardening**, **Authorized Red-Team & Mobile Recon**, **AI / LLM & MCP Supply-Chain Security**, and **Incident Response & Threat Hunting** (`7` upstream engines, `5` playbooks, `12` archetypes). Always enforce `overrides/preferences.md`.

## Rule 0 — Scan & Route First
1. Read `overrides/preferences.md`.
2. Run `super-sec-audit <repo> --fix-hints` (or `--sarif > findings.sarif` / `--fail-on-high` in CI).
3. Run `super-sec-recommend --query "<security goal>"` (`12` archetypes covered).
4. Read ONLY the returned playbook + 1–3 exact engine `SKILL.md` files below.

## 5-Lane Quick Routing

| Lane | Scope | Read Entry Files |
|---|---|---|
| **1: SAST, PR Diff & Crypto** | Secret leaks, SQLi/XSS/RCE sinks, PR diff review, constant-time crypto | `companions/sec-playbooks/appsec-owasp-code-audit.md` · `engines/vibe-shield/SKILL.md` · `engines/trailofbits-sec/INDEX.md` |
| **2: Cloud, API, RLS & CI/CD** | Better Auth, Supabase RLS, IAM, containers, CI/CD SHA pins, CVE audit | `companions/sec-playbooks/cloud-api-auth-hardening.md` · `engines/better-auth-sec/SKILL.md` · `engines/appsec-audit/INDEX.md` |
| **3: Pentest, Mobile & Logic** | Authorized Kali/Burp recon, Firebase APK, business-logic race conditions | `companions/sec-playbooks/redteam-pentest-recon.md` · `engines/kali-pentest/SKILL.md` · `engines/cybersec-pro/INDEX.md` |
| **4: AI / LLM & MCP Security** | Prompt-injection defense, `SKILL.md`/MCP supply chain, agentic CI actions | `companions/sec-playbooks/ai-llm-prompt-security.md` · `engines/ecc-sec-hardening/SKILL.md` |
| **5: Incident & Blue Team** | Forensics, log triage, key rotation, CVSS scoring, SIEM/Sigma hunting | `companions/sec-playbooks/incident-response-triage.md` · `engines/cybersec-pro/INDEX.md` |

## Cross-Hub Links
Binary/app RE → `super-rea` · Code fixes → `super-dev` · Browser verification → `super-auto` · Fleet sweep → `super audit-all`

## CLI
- `super-sec-audit <dir> [--fix-hints] [--json] [--sarif] [--fail-on-high] [--skip-engines]` — static secret & SAST scanner (`18` rules)
- `super-sec-recommend --query "<goal>"` — match top security archetype (`12` archetypes, `--json` supported)
- `super-sec-doctor` — run validation, recommender self-test, audit self-test & symlink check
- `super-sec-update --sync` — fast-forward upstream security engines & regenerate lockfile
- `super-sec-sync --validate` — verify playbooks, scripts, catalog & lockfile integrity
