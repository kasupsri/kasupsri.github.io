import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

function canonical(value) {
  if (Array.isArray(value)) {
    return value.map(canonical).sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
  }
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]));
  }
  return value;
}
const same = (a, b) => JSON.stringify(canonical(a)) === JSON.stringify(canonical(b));

export function evaluateAudit(report, lock, policy, now = new Date()) {
  if (!report || report.error || report.auditReportVersion !== 2 ||
      !report.vulnerabilities || !report.metadata?.vulnerabilities ||
      typeof report.vulnerabilities !== "object" || Array.isArray(report.vulnerabilities)) {
    throw new Error("Missing or invalid npm audit report; fail closed.");
  }
  const findings = Object.entries(report.vulnerabilities);
  const count = report.metadata.vulnerabilities.total;
  if (!Number.isInteger(count) || count !== findings.length) {
    throw new Error("Inconsistent npm audit count; fail closed.");
  }
  if (!findings.length) return { accepted: [], blocked: [] };
  const expiry = Date.parse(policy.expiresAt);
  const approval = Date.parse(policy.approvedAt);
  if (!Number.isFinite(expiry) || !Number.isFinite(approval) ||
      expiry - approval !== 30 * 24 * 60 * 60 * 1000 || now.getTime() < approval) {
    throw new Error("Invalid exception window; fail closed.");
  }
  const accepted = [], blocked = [];
  for (const [name, finding] of findings) {
    const approved = policy.findings[name];
    if (!approved || now.getTime() >= expiry || !Array.isArray(finding.nodes) ||
        !Array.isArray(finding.via) || !Array.isArray(finding.effects)) {
      blocked.push(name);
      continue;
    }
    const nodes = finding.nodes.map(path => {
      const pkg = lock.packages[path];
      return { path, version: pkg?.version, integrity: pkg?.integrity };
    });
    const actual = {
      severity: finding.severity, range: finding.range, isDirect: finding.isDirect,
      via: finding.via, effects: finding.effects, nodes, fixAvailable: finding.fixAvailable,
    };
    if (same(actual, approved)) accepted.push(name);
    else blocked.push(name);
  }
  return { accepted, blocked };
}

if (import.meta.main) {
  const root = resolve(import.meta.dirname, "..");
  const lock = JSON.parse(readFileSync(resolve(root, "package-lock.json"), "utf8"));
  const policy = JSON.parse(readFileSync(resolve(root, "security/build-advisory-exception.json"), "utf8"));
  const run = spawnSync("npm", ["audit", "--json", "--audit-level=low"], {
    cwd: root, encoding: "utf8", timeout: 120_000, maxBuffer: 4 * 1024 * 1024,
  });
  if (run.error || ![0, 1].includes(run.status)) throw new Error("npm audit could not complete; fail closed.");
  let report;
  try { report = JSON.parse(run.stdout); } catch { throw new Error("npm audit output could not be parsed; fail closed."); }
  const result = evaluateAudit(report, lock, policy);
  if (result.accepted.length) console.warn(`Temporarily approved build-only findings (expires ${policy.expiresAt}): ${result.accepted.join(", ")}`);
  if (result.blocked.length) {
    console.error(`Release blocked: new, changed or expired findings: ${result.blocked.join(", ")}`);
    process.exitCode = 1;
  } else console.log("Release security gate passed; no unapproved findings.");
}
