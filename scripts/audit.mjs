#!/usr/bin/env node
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const RULES = [
  { id: "aws-access-key", sev: "CRITICAL", msg: "Possible AWS Access Key ID", re: /\bAKIA[0-9A-Z]{16}\b/g },
  { id: "github-pat", sev: "CRITICAL", msg: "Possible GitHub Personal Access Token", re: /\b(?:ghp_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,})\b/g },
  { id: "openai-anthropic-key", sev: "CRITICAL", msg: "Possible OpenAI/Anthropic API key", re: /\b(?:sk-ant-[A-Za-z0-9_-]{20,}|sk-proj-[A-Za-z0-9_-]{20,})\b/g },
  { id: "stripe-live-key", sev: "CRITICAL", msg: "Stripe live secret key", re: /\bsk_live_[0-9A-Za-z]{16,}\b/g },
  { id: "private-key-header", sev: "CRITICAL", msg: "Private key PEM material in repository", re: /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/g },
  { id: "tls-disabled", sev: "HIGH", msg: "TLS certificate verification disabled (rejectUnauthorized: false / verify=False)", re: /(?:rejectUnauthorized\s*:\s*false|verify\s*=\s*False\b|NODE_TLS_REJECT_UNAUTHORIZED\s*=\s*['"]?0)/g },
  { id: "eval-sink", sev: "MEDIUM", msg: "Dynamic code execution sink (eval / new Function)", re: /\b(?:eval\s*\(|new\s+Function\s*\()/g },
  { id: "xss-innerhtml", sev: "HIGH", msg: "Direct HTML injection sink (dangerouslySetInnerHTML / innerHTML =)", re: /(?:dangerouslySetInnerHTML|\.innerHTML\s*=)/g },
  { id: "cmd-exec-interp", sev: "HIGH", msg: "Shell command template interpolation in exec/execSync", re: /\bexec(?:Sync)?\s*\(\s*`[^`]*\$\{/g },
  { id: "prompt-exfil-skill", sev: "HIGH", msg: "Suspicious instruction/exfil phrase in markdown skill", re: /(?:ignore previous instructions|exfiltrate secrets|curl\s+[^\n]*\|\s*sh)/gi },
];

const SKIP_DIRS = new Set([".git", "node_modules", ".venv", "dist", "build", "__pycache__", ".next"]);
const CODE_EXTS = new Set([".js", ".mjs", ".cjs", ".ts", ".tsx", ".jsx", ".py", ".rb", ".go", ".rs", ".swift", ".sh", ".env", ".json", ".yaml", ".yml", ".toml", ".md"]);

function walkFiles(dir, acc = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(ent.name)) continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walkFiles(full, acc);
    else if (ent.isFile()) acc.push(full);
  }
  return acc;
}

export function scanDirectory(targetDir) {
  const root = path.resolve(targetDir);
  if (!fs.existsSync(root)) throw new Error(`Target not found: ${root}`);
  const findings = [];
  const files = fs.statSync(root).isFile() ? [root] : walkFiles(root);
  let scanned = 0;

  for (const file of files) {
    const rel = path.relative(root, file) || path.basename(file);
    const base = path.basename(file);
    const ext = path.extname(file).toLowerCase();

    if (/^\.env(\.local|\.production)?$/i.test(base) && !base.includes("example")) {
      findings.push({ severity: "HIGH", rule: "env-file-present", file: rel, line: 1, detail: "Unignored .env file found in directory" });
    }
    if (!CODE_EXTS.has(ext) && !/^\.env/.test(base)) continue;
    const st = fs.statSync(file);
    if (st.size > 512 * 1024) continue;
    scanned += 1;

    const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      for (const rule of RULES) {
        rule.re.lastIndex = 0;
        if (rule.re.test(line)) {
          findings.push({ severity: rule.sev, rule: rule.id, file: rel, line: i + 1, detail: rule.msg });
        }
      }
    }
  }

  const summary = { CRITICAL: 0, HIGH: 0, MEDIUM: 0 };
  for (const f of findings) summary[f.severity] = (summary[f.severity] || 0) + 1;
  return { root, scannedFiles: scanned, summary, findings };
}

function runSelfTest() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "super-sec-audit-test-"));
  try {
    fs.writeFileSync(path.join(tmp, "clean.ts"), "export const sum = (a: number, b: number) => a + b;\n", "utf8");
    const fakeAws = "AKIA" + "IOSFODNN7EXAMPLE";
    fs.writeFileSync(path.join(tmp, "leaky.ts"), `const k = "${fakeAws}";\nconst bad = (x: string) => eval(x);\n`, "utf8");
    const cleanRes = scanDirectory(path.join(tmp, "clean.ts"));
    if (cleanRes.findings.length !== 0) throw new Error(`False positive on clean file: ${JSON.stringify(cleanRes)}`);
    const leakyRes = scanDirectory(tmp);
    const rules = new Set(leakyRes.findings.map((f) => f.rule));
    if (!rules.has("aws-access-key") || !rules.has("eval-sink")) {
      throw new Error(`Expected aws-access-key & eval-sink detections, got ${[...rules].join(",")}`);
    }
    console.log(`audit self-test passed: clean=0 findings, fixture detected=${[...rules].join(", ")} cleanly.`);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

const isEntry = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (isEntry) {
  const args = process.argv.slice(2);
  if (args.includes("--self-test")) { runSelfTest(); process.exit(0); }
  if (args.includes("--help") || args.includes("-h")) {
    console.log("Usage: super-sec-audit [dir-or-file] [--json] [--fail-on-high] [--self-test]");
    process.exit(0);
  }
  const target = args.find((a) => !a.startsWith("-")) || process.cwd();
  const res = scanDirectory(target);
  if (args.includes("--json")) console.log(JSON.stringify(res, null, 2));
  else {
    console.log(`=== super-sec Audit (${res.scannedFiles} files scanned) ===`);
    console.log(`CRITICAL=${res.summary.CRITICAL} HIGH=${res.summary.HIGH} MEDIUM=${res.summary.MEDIUM}`);
    for (const f of res.findings.slice(0, 50)) {
      console.log(`  [${f.severity}] ${f.file}:${f.line} (${f.rule}) — ${f.detail}`);
    }
  }
  if (args.includes("--fail-on-high") && (res.summary.CRITICAL > 0 || res.summary.HIGH > 0)) process.exit(2);
}
