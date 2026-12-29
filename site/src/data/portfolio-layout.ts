import { Braces, Server, PanelsTopLeft, Workflow, Activity, Cloud } from "lucide-react";

// Presentation only. Career facts remain in the validated JSON Resume.
export const heroIntro = "I build scalable, cloud-native systems across healthcare, finance and enterprise, with 13+ years of software engineering experience.";

export const featuredProfiles = ["LinkedIn", "GitHub"] as const;
export const expertiseCards = [
  { name: "Languages", icon: Braces, style: "featured" },
  { name: "Backend", icon: Server, style: "standard" },
  { name: "Frontend", icon: PanelsTopLeft, style: "standard" },
  { name: "Messaging & Eventing", icon: Workflow, style: "compact" },
  { name: "Observability", icon: Activity, style: "compact" },
  { name: "Cloud & DevOps", icon: Cloud, style: "wide" },
] as const;
