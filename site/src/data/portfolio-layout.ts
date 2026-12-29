import { Braces, Server, PanelsTopLeft, Workflow, Activity, Cloud, Database, ShieldCheck, ListChecks, Sparkles, Wrench, Layers, FlaskConical, GitMerge } from "lucide-react";

// Presentation only. Career facts remain in the validated JSON Resume.
export const heroIntro = "I build scalable, cloud-native systems across healthcare, finance and enterprise, with 13+ years of software engineering experience.";

export const featuredProfiles = ["LinkedIn", "GitHub"] as const;
// Ordering is presentation only. Each skill group is rendered once.
export const expertiseGroups = [
  { label: "Core stack", featured: true, cards: [
    { name: "Backend", icon: Server },
    { name: "Cloud & DevOps", icon: Cloud },
  ] },
  { label: "Across the stack", featured: false, cards: [
    { name: "Languages", icon: Braces },
    { name: "Frontend", icon: PanelsTopLeft },
    { name: "Databases & Caching", icon: Database },
    { name: "Messaging & Eventing", icon: Workflow },
    { name: "Observability", icon: Activity },
    { name: "Security", icon: ShieldCheck },
  ] },
  { label: "Engineering practice", featured: false, cards: [
    { name: "Practices", icon: ListChecks },
    { name: "AI-assisted Development", icon: Sparkles },
    { name: "Tooling & Productivity", icon: Wrench },
  ] },
] as const;

// Short capability labels describe existing grouped technologies, not new credentials.
export const skillDescriptions: Record<string, string> = {
  Languages: "Use typed and scripting languages across services, interfaces and automation.",
  Backend: "Build scalable .NET microservices and maintainable APIs for complex systems.",
  Frontend: "Deliver React and Angular interfaces for enterprise workflows.",
  "Messaging & Eventing": "Connect distributed services through events, queues and real-time messaging.",
  Observability: "Instrument applications for visibility, troubleshooting and reliable operation.",
  "Cloud & DevOps": "Build and automate cloud-native deployments with containers and CI/CD.",
  "Databases & Caching": "Work with relational and document stores, caching and query optimization.",
  Security: "Protect applications and services through identity, authentication and secure communication.",
  Practices: "Apply Clean Architecture, DDD and automated testing for maintainable software.",
  "AI-assisted Development": "Use AI-assisted workflows for coding, refactoring, testing and documentation.",
  "Tooling & Productivity": "Support code quality, API diagnostics and collaborative engineering workflows.",
};

// Each pillar explains existing résumé practices; it is not a new credential.
export const practicePillars = [
  {
    title: "Design for change",
    icon: Layers,
    description: "Separate responsibilities and model the domain so systems can evolve.",
    keywords: ["Domain-Driven Design (DDD)", "Clean Architecture", "Microservices"],
  },
  {
    title: "Build with confidence",
    icon: FlaskConical,
    description: "Use tests to guide implementation, catch regressions and make refactoring safer.",
    keywords: ["Test-Driven Development (TDD)"],
  },
  {
    title: "Deliver iteratively",
    icon: GitMerge,
    description: "Keep delivery repeatable and improve in small, collaborative increments.",
    keywords: ["CI/CD", "Agile (Scrum/Kanban)"],
  },
] as const;
