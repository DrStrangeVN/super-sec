#!/usr/bin/env node
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

// scope: "all" checks code + configs + markdown; "code" checks executable/source files only.
const RULES = [ // super-sec:ignore
  { id: "aws-access-key", sev: "CRITICAL", scope: "all", msg: "Possible AWS Access Key ID", hint: "Move key to AWS Secrets Manager / IAM OIDC role and rotate immediately.", re: /\bAKIA[0-9A-Z]{16}\b/g },
  { id: "github-pat", sev: "CRITICAL", scope: "all", msg: "Possible GitHub Personal Access Token", hint: "Revoke token in GitHub Developer Settings and use short-lived GITHUB_TOKEN/OIDC.", re: /\b(?:ghp_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,})\b/g },
  { id: "openai-anthropic-key", sev: "CRITICAL", scope: "all", msg: "Possible OpenAI/Anthropic API key", hint: "Store API keys in .env (gitignored) or vault and rotate compromised keys.", re: /\b(?:sk-ant-[A-Za-z0-9_-]{20,}|sk-proj-[A-Za-z0-9_-]{20,})\b/g },
  { id: "stripe-live-key", sev: "CRITICAL", scope: "all", msg: "Stripe live secret key", hint: "Use STRIPE_SECRET_KEY env var and rotate the live key in Stripe Dashboard.", re: /\bsk_live_[0-9A-Za-z]{16,}\b/g },
  { id: "supabase-service-role", sev: "CRITICAL", scope: "all", msg: "Hardcoded JWT / Supabase service_role bearer token", hint: "Keep service_role keys strictly server-side via environment variables.", re: /\beyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{15,}/g },
  { id: "slack-token-webhook", sev: "CRITICAL", scope: "all", msg: "Hardcoded Slack token or incoming webhook URL", hint: "Move Slack bot tokens and webhooks to encrypted secret storage.", re: /(?:xox[baprs]-[0-9A-Za-z-]{20,}|https:\/\/hooks\.slack\.com\/services\/T[A-Z0-9]+\/B[A-Z0-9]+\/[A-Za-z0-9]+)/g },
  { id: "google-api-key", sev: "HIGH", scope: "all", msg: "Possible Google/Firebase API key", hint: "Restrict key by HTTP referrer/package name or move server-only calls behind backend proxy.", re: /\bAIza[0-9A-Za-z_-]{35}\b/g },
  { id: "db-url-credentials", sev: "CRITICAL", scope: "all", msg: "Database connection URL with embedded credentials", hint: "Inject DATABASE_URL from runtime environment instead of committing credentials.", re: /\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis):\/\/[^:\s'"`]+:[^@\s'"`]{4,}@[^\s'"`]+/gi },
  { id: "private-key-header", sev: "CRITICAL", scope: "all", msg: "Private key PEM material in repository", hint: "Remove private key files from git history and mount keys at deploy time.", re: /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/g },
  { id: "tls-disabled", sev: "HIGH", scope: "code", msg: "TLS certificate verification disabled", hint: "Remove insecure TLS bypass flags and configure proper CA trust.", re: /(?:rejectUnauthorized\s*:\s*false|verify\s*=\s*False\b|NODE_TLS_REJECT_UNAUTHORIZED\s*=\s*['"]?0)/g }, // super-sec:ignore
  { id: "xss-innerhtml", sev: "HIGH", scope: "code", msg: "Direct HTML injection sink in DOM", hint: "Render escaped text or sanitize HTML with DOMPurify before DOM insertion.", re: /(?:dangerouslySetInnerHTML|\.innerHTML\s*=)/g }, // super-sec:ignore
  { id: "js-uri-xss", sev: "HIGH", scope: "code", msg: "Unsafe javascript: URI assignment or href", hint: "Validate URLs against an https:/http:/mailto: scheme allowlist.", re: /\b(?:href|src|location)\s*(?:=|:)\s*['"`]\s*javascript:/gi },
  { id: "cmd-exec-interp", sev: "HIGH", scope: "code", msg: "Shell command template interpolation sink", hint: "Replace interpolated shell templates with execFile/spawn argument arrays and shell: false.", re: /\bexec(?:Sync)?\s*\(\s*`[^`]*\$\{/g }, // super-sec:ignore
  { id: "sql-string-interp", sev: "HIGH", scope: "code", msg: "SQL template interpolation risk", hint: "Switch to parameterized SQL placeholders ($1, ?, :param).", re: /(?:`|\bquery\s*\(\s*`)(?:SELECT|INSERT\s+INTO|UPDATE|DELETE\s+FROM)\b[^`]*\$\{/gi },
  { id: "cors-wildcard-creds", sev: "HIGH", scope: "code", msg: "CORS wildcard origin combined with credentials: true", hint: "Replace wildcard '*' origin with an explicit trusted origin allowlist.", re: /Access-Control-Allow-Origin[^;\n]*\*[^;\n]*Access-Control-Allow-Credentials[^;\n]*true|origin\s*:\s*['"]\*['"][^\n]{0,80}credentials\s*:\s*true/gi },
  { id: "chmod-777", sev: "MEDIUM", scope: "code", msg: "World-writable permission 0777/777 set on file or directory", hint: "Use least-privilege permissions such as 0755 for executables and 0600 for secrets.", re: /\bchmod\s+(?:-R\s+)?0?777\b/g },
  { id: "eval-sink", sev: "MEDIUM", scope: "code", msg: "Dynamic code evaluation sink", hint: "Replace dynamic evaluation with JSON.parse or explicit dispatch tables.", re: /\b(?:eval\s*\(|new\s+Function\s*\()/g }, // super-sec:ignore
  { id: "prompt-exfil-skill", sev: "HIGH", scope: "all", msg: "Suspicious instruction/exfil phrase in markdown or script", hint: "Inspect untrusted prompt/script for hidden exfiltration or pipe-to-shell delivery.", re: /(?:ignore previous instructions|exfiltrate secrets|curl\s+[^\n]*\|\s*(?:ba)?sh)/gi }, // super-sec:ignore
];

const DEFAULT_SKIP_DIRS = new Set([".git", "node_modules", ".venv", "dist", "build", "__pycache__", ".next"]);
const CODE_ONLY_EXTS = new Set([".js", ".mjs", ".cjs", ".ts", ".tsx", ".jsx", ".py", ".rb", ".go", ".rs", ".swift", ".sh", ".sql"]);
const ALL_SCANNED_EXTS = new Set([...CODE_ONLY_EXTS, ".env", ".json", ".yaml", ".yml", ".toml", ".md"]);

function walkFiles(dir, skipDirs, acc = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skipDirs.has(ent.name)) continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walkFiles(full, skipDirs, acc);
    else if (ent.isFile()) acc.push(full);
  }
  return acc;
}

export function scanDirectory(targetDir, opts = {}) {
  const root = path.resolve(targetDir);
  if (!fs.existsSync(root)) throw new Error(`Target not found: ${root}`);
  const skipDirs = new Set([...DEFAULT_SKIP_DIRS, ...(opts.skipDirs || [])]);
  const findings = [];
  const files = fs.statSync(root).isFile() ? [root] : walkFiles(root, skipDirs);
  let scanned = 0;

  for (const file of files) {
    const rel = path.relative(root, file) || path.basename(file);
    const base = path.basename(file);
    const ext = path.extname(file).toLowerCase();

    if (/^\.env(\.local|\.production)?$/i.test(base) && !base.includes("example")) {
      findings.push({ severity: "HIGH", rule: "env-file-present", file: rel, line: 1, detail: "Unignored .env file found in directory", hint: "Add .env* to .gitignore and keep only .env.example committed." });
    }
    if (!ALL_SCANNED_EXTS.has(ext) && !/^\.env/.test(base)) continue;
    const st = fs.statSync(file);
    if (st.size > 512 * 1024) continue;
    scanned += 1;

    const isCodeFile = CODE_ONLY_EXTS.has(ext);
    const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (line.includes("super-sec:ignore")) continue;
      for (const rule of RULES) {
        if (rule.scope === "code" && !isCodeFile) continue;
        rule.re.lastIndex = 0;
        if (rule.re.test(line)) {
          findings.push({ severity: rule.sev, rule: rule.id, file: rel, line: i + 1, detail: rule.msg, hint: rule.hint });
        }
      }
    }
  }

  const summary = { CRITICAL: 0, HIGH: 0, MEDIUM: 0 };
  for (const f of findings) summary[f.severity] = (summary[f.severity] || 0) + 1;
  return { root, ruleCount: RULES.length, scannedFiles: scanned, summary, findings };
}

export function toSarif(res) {
  const sevMap = { CRITICAL: "error", HIGH: "error", MEDIUM: "warning" };
  return {
    $schema: "https://json.schemastore.org/sarif-2.1.0.json",
    version: "2.1.0",
    runs: [{
      tool: {
        driver: {
          name: "super-sec-audit",
          informationUri: "https://github.com/DrStrangeVN/super-sec",
          rules: RULES.map((r) => ({ id: r.id, shortDescription: { text: r.msg }, help: { text: r.hint }, defaultConfiguration: { level: sevMap[r.sev] || "warning" } })),
        },
      },
      results: res.findings.map((f) => ({
        ruleId: f.rule,
        level: sevMap[f.severity] || "warning",
        message: { text: `${f.detail}${f.hint ? ` — ${f.hint}` : ""}` },
        locations: [{ physicalLocation: { artifactLocation: { uri: f.file }, region: { startLine: f.line } } }],
      })),
    }],
  };
}

function runSelfTest() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "super-sec-audit-test-"));
  try {
    fs.writeFileSync(path.join(tmp, "clean.ts"), "export const sum = (a: number, b: number) => a + b;\n", "utf8");
    const fakeAws = ["AKIA", "IOSFODNN7EXAMPLE"].join("");
    const fakeDb = ["post", "gres://admin:s3cr3tPass@db.internal:5432/prod"].join("");
    const sqlStr = "SELECT * FROM users WHERE id = ${userId}";
    const badCode = [
      `const k = "${fakeAws}";`,
      `const db = "${fakeDb}";`,
      `const q = \`${sqlStr}\`;`,
      `const bad = (x: string) => ev` + `al(x);`,
      `// chmod` + ` 777 /tmp/app`,
    ].join("\n") + "\n";
    fs.writeFileSync(path.join(tmp, "leaky.ts"), badCode, "utf8");

    const cleanRes = scanDirectory(path.join(tmp, "clean.ts"));
    if (cleanRes.findings.length !== 0) throw new Error(`False positive on clean file: ${JSON.stringify(cleanRes)}`);
    const leakyRes = scanDirectory(tmp);
    const rules = new Set(leakyRes.findings.map((f) => f.rule));
    for (const expected of ["aws-access-key", "db-url-credentials", "sql-string-interp", "eval-sink", "chmod-777"]) {
      if (!rules.has(expected)) throw new Error(`Missing expected rule ${expected}; got ${[...rules].join(",")}`);
    }
    const sarif = toSarif(leakyRes);
    if (sarif.version !== "2.1.0" || !Array.isArray(sarif.runs) || sarif.runs[0].results.length < 5) {
      throw new Error("Invalid SARIF output structure");
    }
    console.log(`audit self-test passed: ${RULES.length} rules loaded, clean=0 findings, SARIF v2.1.0 valid, detections=${[...rules].join(", ")}.`);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

const isEntry = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (isEntry) {
  const args = process.argv.slice(2);
  if (args.includes("--self-test")) { runSelfTest(); process.exit(0); }
  if (args.includes("--help") || args.includes("-h")) {
    console.log("Usage: super-sec-audit [dir-or-file] [--json] [--sarif] [--fix-hints] [--fail-on-high] [--skip-engines] [--self-test]");
    process.exit(0);
  }
  const target = args.find((a) => !a.startsWith("-")) || process.cwd();
  const skipDirs = args.includes("--skip-engines") ? ["engines"] : [];
  const res = scanDirectory(target, { skipDirs });
  if (args.includes("--sarif")) console.log(JSON.stringify(toSarif(res), null, 2));
  else if (args.includes("--json")) console.log(JSON.stringify(res, null, 2));
  else {
    const hints = args.includes("--fix-hints");
    console.log(`=== super-sec Audit (${res.scannedFiles} files scanned, ${res.ruleCount} rules) ===`);
    console.log(`CRITICAL=${res.summary.CRITICAL} HIGH=${res.summary.HIGH} MEDIUM=${res.summary.MEDIUM}`);
    for (const f of res.findings.slice(0, 50)) {
      console.log(`  [${f.severity}] ${f.file}:${f.line} (${f.rule}) — ${f.detail}`);
      if (hints && f.hint) console.log(`      Fix: ${f.hint}`);
    }
  }
  if (args.includes("--fail-on-high") && (res.summary.CRITICAL > 0 || res.summary.HIGH > 0)) process.exit(2);
}
