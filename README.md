# kasup.dev

Personal portfolio and printable CV for Kasup Sri Bandara. Static Astro, TypeScript, Tailwind, shadcn/ui components and a validated public résumé JSON.

## Local development

Use Node 24.24.0 (the CI version).
```sh
cd site
npm ci
npm run build
npm run check
npm test
npm run preview -- --host 127.0.0.1 --port 4321
```

The production artifact is **site/dist/** only. Never publish or upload the repository root, credentials, private résumé records, build logs or local test results. The site is designed to work without a backend, analytics, external fonts or third-party runtime scripts.

- [Public data contract](site/docs/PUBLIC-DATA.md)
- [Design and QA](site/docs/REVIEW.md)
- [Motion design](site/docs/MOTION.md)
- [Release and rollback plan](site/docs/DEPLOY.md)

Hosting: existing GitHub Pages repository with custom domain **kasup.dev**. The CI workflow uses GitHub-hosted runners and deploys only a validated main-branch artifact. See the release plan for the current dependency gate and owner approval. The old Jekyll source remains available in Git history and is not in the new artifact.
