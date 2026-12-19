import type { Area } from "./site";

/** The eleven projects with a page of their own: measured results, limits and architecture. */
export interface Result {
  label: string;
  value: string;
  baseline: string | null;
  condition: string;
  source: string | null;
}

interface ProjectFile {
  slug: string;
  name: string;
  area: Area;
  tagline: string;
  summary: string;
  what: string[];
  results: Result[];
  headline: number;
  limits: string[];
  stack: string[];
  diagram: string | null;
  links: { label: string; url: string }[];
  period: string;
}

export interface Project extends ProjectFile {
  repo: string;
}

const files = import.meta.glob<ProjectFile>("./projects/*.json", { eager: true, import: "default" });

const order = [
  "invoice-audit-agent",
  "llm-inference-engine",
  "realtime-fraud-detection",
  "incident-room",
  "mcp-gateway",
  "job-market-radar",
  "defect-inspection-service",
  "lowres-speech-recognition",
  "agent-trace-evals",
  "two-stage-recommender",
  "small-model-training",
];

export const projects: Project[] = order.map((slug) => {
  const file = files[`./projects/${slug}.json`];
  if (!file) throw new Error(`missing project data: ${slug}`);
  return { ...file, repo: `https://github.com/kramit1116/${slug}` };
});

export const sourceUrl = (p: Project, path: string) => `${p.repo}/blob/main/${path}`;
