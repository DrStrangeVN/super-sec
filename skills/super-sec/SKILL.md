---
name: super-sec
description: Unified AppSec Audit, Secret Scanner (super-sec-audit), OWASP/API/Auth RLS Hardening, Authorized Red-Team/Kali Pentest, AI/LLM Security, and Incident Triage Hub.
---

# super-sec

One security engineering & audit hub covering **Static SAST & Secret Hygiene (`super-sec-audit`)**, **API / Auth / Cloud RLS Hardening**, **Authorized Red-Team & Pentesting**, **AI / LLM & MCP Supply-Chain Security**, and **Incident Response & Forensics**.

## Rule 0
1. Read `overrides/preferences.md`.
2. Run `super-sec-audit <repo>` and `super-sec-recommend --query "<security task>"`.
3. Read ONLY the returned playbook + 1–3 exact engine `SKILL.md` files below.

## 5-Lane Quick Routing

| Lane | Scope | Read Entry Files |
|---|---|---|
| **1: SAST & Secret Audit** | Secret leaks, XSS/SQLi/eval sinks, differential PR security review | `companions/sec-playbooks/appsec-owasp-code-audit.md` · `engines/trailofbits-sec/INDEX.md` · `engines/vibe-shield/SKILL.md` |
| **2: Cloud, API & Auth RLS** | Better Auth, JWT/CORS, Postgres RLS, Docker & IAM audits | `companions/sec-playbooks/cloud-api-auth-hardening.md` · `engines/better-auth-sec/SKILL.md` · `engines/appsec-audit/INDEX.md` |
| **3: Pentest & Recon** | Authorized Kali/web/network recon, Burp parsing, CVSS | `companions/sec-playbooks/redteam-pentest-recon.md` · `engines/kali-pentest/SKILL.md` · `engines/cybersec-pro/INDEX.md` |
| **4: AI / LLM & MCP Security** | Prompt-injection, SKILL.md/MCP supply-chain & agentic audit | `companions/sec-playbooks/ai-llm-prompt-security.md` · `engines/ecc-sec-hardening/SKILL.md` |
| **5: Incident & Forensics** | Log analysis, threat hunting, breach containment & key rotation | `companions/sec-playbooks/incident-response-triage.md` · `engines/cybersec-pro/INDEX.md` |

## Cross-Hub Links
Binary/app RE → `super-rea` · Code fixes → `super-dev` · Browser inspection → `super-auto`

## CLI
`super-sec-audit <dir> [--fail-on-high]` · `super-sec-recommend --query "..."` · `super-sec-doctor` · `super-sec-update --sync`
