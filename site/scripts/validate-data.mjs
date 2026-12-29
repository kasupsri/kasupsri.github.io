import { z } from "zod";
import Ajv from "ajv";
import formats from "ajv-formats";
import schema from "@jsonresume/schema/schema.json" with { type: "json" };
import data from "../src/data/resume.public.json" with { type: "json" };

const official = formats(new Ajv({ strict: false })).compile(schema);
const text = z
  .string()
  .min(1)
  .refine(
    (s) =>
      s.trim() === s &&
      !/-----BEGIN .*PRIVATE KEY-----|(?:password|secret|token|api[_ -]?key)\s*[:=]|gh[pousr]_\w{20,}|github_pat_\w{20,}|sk-(?:proj-)?[A-Za-z0-9_-]{20,}|AKIA[A-Z0-9]{16}/i.test(
        s,
      ),
  );
const url = z
  .url({ protocol: /^https$/, hostname: z.regexes.domain })
  .refine(
    (s) =>
      /^https:\/\/[^\s@?#\\]+$/.test(s) &&
      new URL(s).href.replace(/\/$/, "") === s.replace(/\/$/, ""),
  );
const date = z.union([
  z.string().regex(/^[12]\d{3}(-(0[1-9]|1[012]))?$/),
  z.iso.date(),
]);
const ordered = ({ startDate, endDate }) =>
  !endDate || endDate.padEnd(10, "9") >= startDate;
const object = z.strictObject;
const publicOnly = object({
  basics: object({
    name: text,
    label: text,
    image: url.refine((s) => new URL(s).pathname === "/assets/images/profile.jpg"),
    email: z.email(),
    url,
    summary: text,
    profiles: z.array(object({ network: text, username: text, url })).min(1),
  }),
  work: z
    .array(
      object({
        name: text,
        position: text,
        startDate: date,
        endDate: date.optional(),
        summary: text,
        highlights: z.array(text).min(1),
      }).refine(ordered),
    )
    .min(1),
  education: z.array(
    object({
      institution: text,
      studyType: text,
      area: text,
      startDate: date,
      endDate: date,
      summary: text,
    }).refine(ordered),
  ),
  certificates: z.array(object({ name: text, issuer: text, url })),
  skills: z.array(object({ name: text, keywords: z.array(text).min(1) })),
  languages: z.array(object({ language: text, fluency: text })),
  interests: z.array(object({ name: text, keywords: z.array(text) })),
  projects: z.array(z.never()).optional(),
});

export function validate(value) {
  const local = publicOnly.safeParse(value);
  const standard = official(value);
  if (!local.success || !standard) {
    const paths = local.success
      ? []
      : local.error.issues.map((i) => i.path.join("."));
    throw new Error(
      "Invalid public resume at " +
        [...paths, ...(official.errors ?? []).map((e) => e.instancePath)].join(
          ", ",
        ),
    );
  }
}
if (import.meta.main) {
  validate(data);
  console.log("Public allowlist and JSON Resume passed");
}
