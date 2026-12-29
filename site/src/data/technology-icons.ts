import {
  siDotnet, siTypescript, siJavascript, siGo, siPython, siReact, siAngular,
  siHtml5, siSass, siSwagger, siApachekafka, siRabbitmq, siMqtt,
  siOpentelemetry, siPrometheus, siGrafana, siJaeger, siDocker, siKubernetes,
  siTerraform, siGitlab, siPostgresql, siMongodb, siRedis, siKeycloak,
  siJsonwebtokens, siOpenid, siCursor, siGithubcopilot, siPostman, siGit,
  siNotion, siJira, siConfluence,
} from "simple-icons";
import { faAws } from "@fortawesome/free-brands-svg-icons";

interface TechnologyMark { viewBox: string; paths: string[] }
const simple = (icon: {path: string}): TechnologyMark => ({viewBox: "0 0 24 24", paths: [icon.path]});
const [awsWidth, awsHeight, , , awsPaths] = faAws.icon;
const aws: TechnologyMark = {
  viewBox: `0 0 ${awsWidth} ${awsHeight}`,
  paths: Array.isArray(awsPaths) ? awsPaths : [awsPaths],
};

// Only named technologies with available brand marks. Generic concepts remain text.
export const technologyMarks: Record<string, TechnologyMark> = {
  TypeScript: simple(siTypescript),
  JavaScript: simple(siJavascript),
  Go: simple(siGo),
  Python: simple(siPython),
  ".NET Core": simple(siDotnet),
  "ASP.NET Core": simple(siDotnet),
  "Entity Framework Core": simple(siDotnet),
  "OpenAPI/Swagger": simple(siSwagger),
  React: simple(siReact),
  "Angular (SPA, enterprise-scale)": simple(siAngular),
  HTML5: simple(siHtml5),
  "CSS/SASS": simple(siSass),
  Kafka: simple(siApachekafka),
  RabbitMQ: simple(siRabbitmq),
  MQTT: simple(siMqtt),
  OpenTelemetry: simple(siOpentelemetry),
  Prometheus: simple(siPrometheus),
  Grafana: simple(siGrafana),
  Jaeger: simple(siJaeger),
  "AWS (EKS, Lambda, API Gateway)": aws,
  Docker: simple(siDocker),
  Kubernetes: simple(siKubernetes),
  Terraform: simple(siTerraform),
  "GitLab CI/CD": simple(siGitlab),
  PostgreSQL: simple(siPostgresql),
  MongoDB: simple(siMongodb),
  Redis: simple(siRedis),
  Keycloak: simple(siKeycloak),
  JWT: simple(siJsonwebtokens),
  "OpenID Connect": simple(siOpenid),
  Cursor: simple(siCursor),
  "GitHub Copilot Enterprise - structured prompting for code generation": simple(siGithubcopilot),
  Postman: simple(siPostman),
  "Swagger UI": simple(siSwagger),
  "Git (GitHub/GitLab/Bitbucket)": simple(siGit),
  Notion: simple(siNotion),
  Jira: simple(siJira),
  Confluence: simple(siConfluence),
};

// Devicon's actual technology shapes for brands absent from Simple Icons.
// SVG URLs are bundled by Vite; a monochrome CSS mask preserves their silhouettes.
import csharp from "devicon/icons/csharp/csharp-plain.svg?url";
import azure from "devicon/icons/azure/azure-plain.svg?url";
import sqlServer from "devicon/icons/microsoftsqlserver/microsoftsqlserver-plain.svg?url";
import visualStudio from "devicon/icons/visualstudio/visualstudio-plain.svg?url";
import vscode from "devicon/icons/vscode/vscode-plain.svg?url";

export const technologyMasks: Record<string, string> = {
  "C#": csharp,
  "Azure (AKS, Functions, App Service, Event Grid, Key Vault)": azure,
  "Azure Service Bus": azure,
  "Event Hubs": azure,
  "Azure DevOps": azure,
  "Application Insights": azure,
  "Azure Monitor": azure,
  "Azure OpenAI APIs": azure,
  "SQL Server": sqlServer,
  "Visual Studio": visualStudio,
  "VS Code": vscode,
};
