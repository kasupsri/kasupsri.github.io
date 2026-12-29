import test from "node:test";
import assert from "node:assert/strict";
import policy from "../security/build-advisory-exception.json" with { type: "json" };
import lock from "../package-lock.json" with { type: "json" };
import { evaluateAudit } from "../scripts/audit-release.mjs";

const date = new Date("2027-01-01T00:00:00Z");
function report() {
  return {
    auditReportVersion: 2,
    vulnerabilities: Object.fromEntries(Object.entries(policy.findings).map(([key, v]) => [
      key, { ...structuredClone(v), nodes: v.nodes.map(n => n.path) },
    ])),
    metadata: { vulnerabilities: { total: Object.keys(policy.findings).length } },
  };
}

test("exact approved package/advisory graph passes within 30 days", () => {
  const result = evaluateAudit(report(), lock, policy, date);
  assert.equal(result.accepted.length, 6);
  assert.deepEqual(result.blocked, []);
});
test("new advisory, same package, is blocked", () => {
  const r = report();
  r.vulnerabilities["css-what"].via.push({ url: "https://github.com/advisories/GHSA-new", severity: "low" });
  assert.deepEqual(evaluateAudit(r, lock, policy, date).blocked, ["css-what"]);
});
test("new package even at low severity is blocked", () => {
  const r = report();
  r.vulnerabilities.new = { severity: "low" };
  r.metadata.vulnerabilities.total++;
  assert.deepEqual(evaluateAudit(r, lock, policy, date).blocked, ["new"]);
});
test("changed locked version or integrity is blocked", () => {
  for (const key of ["version","integrity"]) {
    const changed = structuredClone(lock);
    changed.packages["node_modules/css-what"][key] = "different";
    assert.deepEqual(evaluateAudit(report(), changed, policy, date).blocked, ["css-what"]);
  }
});
test("expired exception blocks even the original findings", () => {
  assert.equal(evaluateAudit(report(), lock, policy, new Date(policy.expiresAt)).blocked.length, 6);
});
test("clean report passes even after expiry", () => {
  assert.deepEqual(evaluateAudit({auditReportVersion:2,vulnerabilities:{},metadata:{vulnerabilities:{total:0}}},lock,policy,new Date("2027-02-01")), {accepted:[],blocked:[]});
});
test("audit failures never pass", () => {
  assert.throws(() => evaluateAudit({error:{code:"ENETUNREACH"}},lock,policy,date));
  const r=report(); r.metadata.vulnerabilities.total=0;
  assert.throws(() => evaluateAudit(r,lock,policy,date));
});
