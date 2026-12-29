import test from "node:test";
import assert from "node:assert/strict";
import data from "../src/data/resume.public.json" with { type: "json" };
import { validate } from "../scripts/validate-data.mjs";
test("published data passes both contracts", () => validate(data));
for (const [name, change] of Object.entries({
  custom: (r) => (r.custom = {}),
  phone: (r) => (r.basics.phone = "private"),
  token: (r) => (r.basics.profiles[0].token = "private"),
  notes: (r) => (r.work[0].notes = "private"),
  proof: (r) => (r.certificates[0].proof = "private"),
  project: (r) => r.projects.push({ private: true }),
  secret: (r) => r.work[0].highlights.push("api_key=example"),
  scheme: (r) => (r.basics.url = "javascript:alert(1)"),
  credentials: (r) => (r.basics.url = "https://a:b@example.org/"),
  query: (r) => (r.basics.url = "https://example.org/?token=a"),
  month: (r) => (r.work[0].startDate = "2023-13"),
  leap: (r) => (r.work[0].startDate = "2023-02-29"),
  reversed: (r) => (r.work[0].endDate = "2020"),
  officialYear: (r) => (r.work[0].startDate = "3000-01-01"),
}))
  test("rejects " + name, () => {
    const copy = structuredClone(data);
    change(copy);
    assert.throws(() => validate(copy), /Invalid public resume/);
  });
