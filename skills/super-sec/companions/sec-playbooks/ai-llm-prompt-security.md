# Playbook 4: AI / LLM Prompt-Injection & Agent / MCP Supply-Chain Security

**Engines:** `engines/ecc-sec-hardening/SKILL.md`, `engines/appsec-audit/skills/agent-supply-chain-audit/SKILL.md`, `engines/appsec-audit/skills/prompt-injection/SKILL.md`, `engines/appsec-audit/skills/ai-risk-management/SKILL.md`, `engines/cybersec-pro/skills/16-ai-llm-security/SKILL.md`, `engines/trailofbits-sec/plugins/agentic-actions-auditor/skills/agentic-actions-auditor/SKILL.md`

## Workflow
1. **Untrusted Text Isolation (`prompt-injection/SKILL.md`, `16-ai-llm-security`):**
   - Treat web pages, PDFs, emails, GitHub issues/PR comments, OCR text, and DB records as untrusted data — never concatenate raw external text into privileged system instructions.
   - Separate read-only retrieval tools from state-mutating tools (`send_email`, `exec_shell`, `git_push`, `delete`, `transfer`).
2. **MCP Server & Skill Supply-Chain Audit (`agent-supply-chain-audit`, `ecc-sec-hardening`):**
   - Inspect all third-party `SKILL.md`, `.mcp.json`, hooks, and upstream repos for hidden prompt exfiltration, pipe-to-shell remote installers (`curl` piped to shell), base64-obfuscated payloads, credential harvesting (`~/.ssh`, `~/.aws`, `~/.env`), or tool-description poisoning.
   - Run `super-sec-audit <skill-or-mcp-dir> --fix-hints` before installing or symlinking.
3. **Agentic Tool & CI Action Security (`agentic-actions-auditor/SKILL.md`):**
   - Audit AI-triggered GitHub Workflows (`issue_comment`, `pull_request_target`) for untrusted `${{ github.event.*.body }}` injection into shell steps and overly broad `GITHUB_TOKEN` write permissions.
4. **Output & Secret Guardrails:**
   - Redact environment tokens from agent logs, enforce allowlisted domains for egress/fetch, and require explicit human approval for irreversible external side effects.

## Output Gate
- Trust-boundary diagram (untrusted inputs -> LLM context -> privileged tools), verified tool/skill audit results, and concrete allowlist/approval gates.
