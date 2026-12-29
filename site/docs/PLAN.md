# KAS-9 — Portfolio redesign, implementation plan

## Goal and guardrails
Rebuild the published portfolio as an original Apple-inspired design: generous whitespace, refined typography, lean navigation, white/graphite surfaces, restrained blue accent, and purposeful responsive cards. Reuse only existing visible career information. No Apple branding, copied imagery, new claims, employer data beyond previously published profile information, or tracking scripts. No changes to the main branch, Pages pipeline, custom domain or DNS until owner review. The prototype is isolated inside `site/`; migrate legacy Jekyll files only in a separately reviewed release step.

## Data architecture (KAS-15)
- Adopt the portable JSON Resume standard for `basics`, `work`, `education`, `certificates`, `skills`, `languages`, `interests`, and optional `projects`. One public seed built from existing rendered site data; normalize date precision without inventing dates, omit non-rendered source comments and empty values. Existing quantified claims are self-reported website content; do not extrapolate.
- Website imports `src/data/resume.public.json` at build time and validates it against both JSON Resume and a stricter local allowlist. Never put private master JSON in `public/`, source branch, CI, logs, or the public repo. Existing profile data is public; encryption cannot make rendered data confidential.
- Future private `career-data` repo and encrypted master (`SOPS + age`) only after owner confirms key custody/recovery and access. Keep decryption keys separate, offline recovery, no automatic key sharing with the website or agents. Model `custom` metadata with stable IDs, proof/source, visibility, skill and industry tags. Generate explicit allowlisted public export, never blindly copy a master or its arbitrary custom fields. JSON Resume compatibility means a future CV tool can ingest the data. Job-specific CV variants are private, selecting achievement IDs and wording approved by the owner; no fabricated facts. An ATS-friendly print route uses the public seed initially.

## Deliverables
1. Existing content audit and data contract (KAS-15).
2. Astro 7 + React 19 + TypeScript + Tailwind 4 + genuine shadcn/ui source components; clean layouts, sections, stateless static cards and accessible mobile/desktop navigation. Local image asset, no new third-party fetches. (KAS-16)
3. JSON validation and negative tests, responsive and keyboard tests, semantic heading structure, working anchors and print route at `/print`, page metadata, build and type-check, private preview. (KAS-17)
4. Owner review, then separate migration/CI update with rollback to prior Pages build; production remains intact pending approval. (KAS-18)

## Design system
Use system sans-serif, clear hierarchy, accessible text contrast, subtle border radii/shadows, consistent 8px rhythm, 1160px content maximum and generous section spacing. Single editorial hero with portrait, short role and clear actions (View experience, CV, GitHub/LinkedIn). Subsequent work history, capabilities, education, certificates and contact; no fictitious case studies or black-box AI-generated credential claims. Responsive at 360/390/768/1440 widths; honor reduced motion and print. The site must remain readable with JavaScript disabled.

References: https://ui.shadcn.com/docs/installation/astro ; https://docs.astro.build/en/guides/deploy/github/ ; https://jsonresume.org/spec ; https://getsops.io/docs/ .
