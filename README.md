# super-sec

Unified AppSec Audit, Secret Scanner (`super-sec-audit`), OWASP/Cloud/Supabase RLS Hardening, AI/LLM Supply-Chain Security, Incident Triage, and Authorized Red-Team Hub (`7` upstream engines, `5` playbooks, `12` archetypes).

## Quick Install & Verify
```bash
bash scripts/install.sh
super-sec-audit /path/to/repo --fix-hints
super-sec-recommend --query "audit Supabase RLS và secret key"
super-sec-doctor
```

## CLI Commands
| Command | Purpose |
|---|---|
| `super-sec-audit <dir> [--fix-hints] [--sarif] [--fail-on-high]` | Scan code/configs against `18` secret & SAST rules (`SARIF v2.1.0` supported) |
| `super-sec-recommend --query "..."` | Pick the exact security playbook & engine `SKILL.md` paths (`12` archetypes) |
| `super-sec-doctor` | Validate manifests, playbooks, audit self-test & agent symlinks |
| `super-sec-update --sync` | Fast-forward vendored upstream security engines & update `engines.lock.json` |
| `super-sec-sync --validate` | Run CI integrity checks across catalog, lockfile, and scripts |
