import type { Area } from "./site";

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

/** The one figure shown in lists, written short. Every number is in the project's README. */
interface Figure {
  value: string;
  caption: string;
}

export interface Project extends ProjectFile {
  index: number;
  repo: string;
  figure: Figure;
}

const files = import.meta.glob<ProjectFile>("./projects/*.json", { eager: true, import: "default" });

const order: [slug: string, figure: Figure][] = [
  ["invoice-audit-agent", { value: "98.0%", caption: "of injected invoice errors found, against 14.7% with rules alone" }],
  ["llm-inference-engine", { value: "6.2 s → 0.16 s", caption: "p50 time to first token once prefix caching is on" }],
  ["mcp-gateway", { value: "13 / 15", caption: "scripted attacks stopped, with 0 of 100 normal calls blocked" }],
  ["agent-trace-evals", { value: "0 lost", caption: "of 68,400 acknowledged spans, across 20 SIGKILLs under load" }],
  ["realtime-fraud-detection", { value: "0.81", caption: "PR-AUC on the test period, against 0.19 for tuned rules" }],
  ["defect-inspection-service", { value: "0.721", caption: "micro score of a 27.5 MB student, against 0.786 for its teacher" }],
  ["two-stage-recommender", { value: "0.0141", caption: "recall@50 on random exposure, against 0.0126 for popularity" }],
  ["incident-room", { value: "0 lost", caption: "edits when a sync server is killed mid-session, 5 runs" }],
  ["job-market-radar", { value: "0.71", caption: "nDCG@10 for hybrid search, against 0.61 for keyword" }],
];

export const projects: Project[] = order.map(([slug, figure], i) => {
  const file = files[`./projects/${slug}.json`];
  if (!file) throw new Error(`missing project data: ${slug}`);
  return { ...file, index: i + 1, repo: `https://github.com/kramit1116/${slug}`, figure };
});

export const sourceUrl = (p: Project, path: string) => `${p.repo}/blob/main/${path}`;

export const pad = (n: number) => String(n).padStart(2, "0");
