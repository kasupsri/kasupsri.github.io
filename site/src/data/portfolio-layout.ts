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
