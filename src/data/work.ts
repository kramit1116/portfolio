import type { Area } from "./site";
import { projects } from "./projects";
import list from "./work.json";

/** Everything on the home page and in the terminal, in home-page order. Copy lives in work.json. */
export interface Work {
  id: string;
  name: string;
  area: Area;
  hook: string;
  text: string;
  stack: string[];
  code?: string;
  live?: string;
  /** More places to go, such as an older version. */
  also?: { label: string; url: string }[];
  /** Page on this site, for the projects that have one. */
  page?: string;
}

export const work: Work[] = (list as Work[]).map((w) =>
  projects.some((p) => p.slug === w.id) ? { ...w, page: `/work/${w.id}` } : w,
);

export const workFor = (id: string) => {
  const w = work.find((x) => x.id === id);
  if (!w) throw new Error(`missing from work.json: ${id}`);
  return w;
};
