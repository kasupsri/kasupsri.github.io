# Publishing résumé data

The sole public input is `src/data/resume.public.json`. Everything in it must be safe to publish, including fields omitted from a view. The current snapshot contains one profile with three social links, six roles with 31 highlights, one degree, six certificates, eleven skill groups and three interests. The owner removed language proficiency from this public data contract. Projects are empty. The portrait uses the local path from the profile image URL. Claims and figures come from the published profile and have not been independently verified.

Run `npm run build`, `npm run check` and `npm test` from site, in that order. The build checks both the installed JSON Resume schema with Ajv and the strict Zod contract in scripts/validate-data.mjs. The latter limits fields at every level, accepts calendar dates at published precision, requires clean HTTPS links and blocks common credential patterns. Nonempty projects require a reviewed schema and rendering change. Page tests inspect dist after a build.

## Future export

1. Keep master records, evidence, IDs, visibility, tags, notes and job applications outside this repository, its CI and its logs. No vault or keys are provisioned here. Before creating a separate encrypted store, agree with the owner on access, key custody and offline recovery.
2. In the private environment, select only explicitly public records and approved wording. Construct fresh objects field by field for every nested collection. Drop private IDs and metadata. Never spread source objects or default missing visibility to public.
3. Validate the candidate there against both contracts. Review every value, link, image and diff for confidentiality and accuracy before transferring only the approved public file. Structural checks cannot detect arbitrary secrets in free text.
4. Keep tailored variants private. Select approved achievement IDs and wording per application, preserve source dates and claims, and render separately. The website CV always uses the same public export as the home page.

Before release, inspect both pages at 360, 390, 768 and 1440px, tab through navigation and disclosures, toggle with Enter or Space, and check print preview for complete lists and page breaks.

The release review removes the generic education paragraph from the public JSON and both rendered pages; the degree, institution and dates remain. The revised professional summary is concise wording of existing published experience, not additional claims. The hero carries the career duration and industries; About focuses on capabilities. The print CV includes both.
