# cybersec-pro — Skill Index

Upstream: https://github.com/Masriyan/Claude-Code-CyberSecurity-Skill.git

Read **only** the specific `SKILL.md` needed for the current task.

| Skill | Entry | Purpose |
|---|---|---|
| `01-recon-osint` | [skills/01-recon-osint/SKILL.md](skills/01-recon-osint/SKILL.md) | Comprehensive reconnaissance and open-source intelligence gathering for security assessments |
| `02-vulnerability-scanner` | [skills/02-vulnerability-scanner/SKILL.md](skills/02-vulnerability-scanner/SKILL.md) | Automated vulnerability scanning, CVE detection, dependency auditing, and security configuration assessment |
| `Exploit Development & Payload Engineering` | [skills/03-exploit-development/SKILL.md](skills/03-exploit-development/SKILL.md) | Proof-of-concept development, payload crafting, shellcode generation, and exploitation techniques |
| `04-reverse-engineering` | [skills/04-reverse-engineering/SKILL.md](skills/04-reverse-engineering/SKILL.md) | Binary analysis, disassembly, decompilation, firmware RE, and protocol reverse engineering |
| `05-malware-analysis` | [skills/05-malware-analysis/SKILL.md](skills/05-malware-analysis/SKILL.md) | Static/dynamic malware analysis, YARA rule generation, sandbox configuration, and behavioral profiling |
| `06-threat-hunting` | [skills/06-threat-hunting/SKILL.md](skills/06-threat-hunting/SKILL.md) | IOC extraction, threat intelligence correlation, MITRE ATT&CK mapping, and hunt hypothesis generation |
| `07-incident-response` | [skills/07-incident-response/SKILL.md](skills/07-incident-response/SKILL.md) | Use for incident response coordination, evidence preservation, forensic timeline reconstruction, or post-incident review. For routine log parsing without an incident, use 12-log-analysis. |
| `08-network-security` | [skills/08-network-security/SKILL.md](skills/08-network-security/SKILL.md) | Network traffic analysis, PCAP parsing, IDS/IPS rule creation, and firewall configuration auditing |
| `09-web-security` | [skills/09-web-security/SKILL.md](skills/09-web-security/SKILL.md) | OWASP Top 10 testing, XSS/SQLi detection, API security assessment, and authentication testing |
| `10-cloud-security` | [skills/10-cloud-security/SKILL.md](skills/10-cloud-security/SKILL.md) | AWS/Azure/GCP security auditing, container hardening, IaC scanning, and Kubernetes security |
| `11-csoc-automation` | [skills/11-csoc-automation/SKILL.md](skills/11-csoc-automation/SKILL.md) | SOC alert triage automation, incident playbook creation, escalation workflows, and shift reporting |
| `12-log-analysis` | [skills/12-log-analysis/SKILL.md](skills/12-log-analysis/SKILL.md) | Use to parse and correlate security logs or build SIEM queries and detection rules. For incident coordination and forensic evidence handling, use 07-incident-response. |
| `13-crypto-analysis` | [skills/13-crypto-analysis/SKILL.md](skills/13-crypto-analysis/SKILL.md) | Cipher identification, SSL/TLS auditing, hash analysis, key strength assessment, and crypto implementation review |
| `Red Team Operations & C2 Framework` | [skills/14-red-team-ops/SKILL.md](skills/14-red-team-ops/SKILL.md) | Red team engagement planning, C2 infrastructure setup, lateral movement, persistence, and social engineering |
| `15-blue-team-defense` | [skills/15-blue-team-defense/SKILL.md](skills/15-blue-team-defense/SKILL.md) | System hardening, detection engineering, baseline monitoring, and patch management |
| `16-ai-llm-security` | [skills/16-ai-llm-security/SKILL.md](skills/16-ai-llm-security/SKILL.md) | Use to review LLM trust boundaries, RAG access, tool permissions, and model provenance. |
| `17-mobile-security` | [skills/17-mobile-security/SKILL.md](skills/17-mobile-security/SKILL.md) | Use to review Android and iOS artifacts against OWASP MASVS. |
| `18-ot-ics-security` | [skills/18-ot-ics-security/SKILL.md](skills/18-ot-ics-security/SKILL.md) | Use to review OT and ICS segmentation, passive telemetry, and IEC 62443 alignment. |
| `19-grc-compliance` | [skills/19-grc-compliance/SKILL.md](skills/19-grc-compliance/SKILL.md) | Use to map controls, assess risk, and prepare audit evidence. |
| `20-supply-chain-security` | [skills/20-supply-chain-security/SKILL.md](skills/20-supply-chain-security/SKILL.md) | Use to review SBOMs, dependency risks, build controls, and artifact provenance. |
| `21-threat-intelligence` | [skills/21-threat-intelligence/SKILL.md](skills/21-threat-intelligence/SKILL.md) | Use to produce threat intelligence, normalize IOCs, and prepare STIX/TAXII sharing. |
| `22-purple-team` | [skills/22-purple-team/SKILL.md](skills/22-purple-team/SKILL.md) | Use to run purple-team tabletop exercises and validate detection coverage offline. |
| `23-telemetry-quality` | [skills/23-telemetry-quality/SKILL.md](skills/23-telemetry-quality/SKILL.md) | Use to audit ingestion lag, schema drift, or missing SIEM events. |
| `24-detection-regression` | [skills/24-detection-regression/SKILL.md](skills/24-detection-regression/SKILL.md) | Use to verify a SIEM or EDR rule change against labeled fixtures. |
| `25-alert-fatigue-review` | [skills/25-alert-fatigue-review/SKILL.md](skills/25-alert-fatigue-review/SKILL.md) | Use to tune noisy detections without losing useful alerts. |
| `26-evidence-integrity` | [skills/26-evidence-integrity/SKILL.md](skills/26-evidence-integrity/SKILL.md) | Use to verify hashes and chain of custody for collected artifacts. |
| `27-recovery-readiness` | [skills/27-recovery-readiness/SKILL.md](skills/27-recovery-readiness/SKILL.md) | Use to validate backups, restore drills, RTO, or RPO. |
| `28-identity-access-review` | [skills/28-identity-access-review/SKILL.md](skills/28-identity-access-review/SKILL.md) | Use to review stale IAM roles, access recertification, or privilege drift. |
| `29-secret-rotation-review` | [skills/29-secret-rotation-review/SKILL.md](skills/29-secret-rotation-review/SKILL.md) | Use to plan credential rotation and verify dependent services migrate safely. |
| `30-patch-verification` | [skills/30-patch-verification/SKILL.md](skills/30-patch-verification/SKILL.md) | Use to verify remediation or close a vulnerability ticket after deployment. |
| `31-sbom-reconciliation` | [skills/31-sbom-reconciliation/SKILL.md](skills/31-sbom-reconciliation/SKILL.md) | Use to reconcile SBOM inventory against shipped releases and lockfiles. |
| `32-ci-control-review` | [skills/32-ci-control-review/SKILL.md](skills/32-ci-control-review/SKILL.md) | Use to review CI/CD pipeline permissions, release approvals, and provenance policy. |
| `33-cloud-drift-review` | [skills/33-cloud-drift-review/SKILL.md](skills/33-cloud-drift-review/SKILL.md) | Use to compare cloud deployment exports against approved IaC or baseline. |
| `34-incident-retrospective` | [skills/34-incident-retrospective/SKILL.md](skills/34-incident-retrospective/SKILL.md) | Use to turn a resolved incident into a blameless postmortem and tracked improvements. |
| `35-security-exception-review` | [skills/35-security-exception-review/SKILL.md](skills/35-security-exception-review/SKILL.md) | Use to evaluate time-bound risk acceptance and compensating controls. |
| `36-data-retention-audit` | [skills/36-data-retention-audit/SKILL.md](skills/36-data-retention-audit/SKILL.md) | Use to compare security log or evidence retention against policy and legal holds. |
| `37-ai-agent-control-review` | [skills/37-ai-agent-control-review/SKILL.md](skills/37-ai-agent-control-review/SKILL.md) | Use to review defensive AI tool permissions, human approvals, and data boundaries. |
| `38-threat-model-review` | [skills/38-threat-model-review/SKILL.md](skills/38-threat-model-review/SKILL.md) | Review a design or data-flow diagram for missing trust boundaries, ownership, and defensive controls before implementation. Use for architecture reviews, not live testing. |
| `39-security-report-qa` | [skills/39-security-report-qa/SKILL.md](skills/39-security-report-qa/SKILL.md) | Check a draft security assessment report before delivery for unsupported claims, mismatched severity, missing evidence, and sensitive data exposure. |
