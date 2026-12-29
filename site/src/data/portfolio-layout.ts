import { Braces, Server, PanelsTopLeft, Workflow, Activity, Cloud } from "lucide-react";

// Presentation only. Career facts remain in the validated JSON Resume.
export const heroIntro = "I build scalable, cloud-native systems across healthcare, finance and enterprise, with 13+ years of software engineering experience.";

export const featuredProfiles = ["LinkedIn", "GitHub"] as const;
export const expertiseCards = [
  { name: "Languages", icon: Braces },
  { name: "Backend", icon: Server },
  { name: "Frontend", icon: PanelsTopLeft },
  { name: "Messaging & Eventing", icon: Workflow },
  { name: "Observability", icon: Activity },
  { name: "Cloud & DevOps", icon: Cloud },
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
