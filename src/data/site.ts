export type Area = "play" | "apps" | "ai" | "hood";

export const areas: Record<Area, string> = {
  play: "Games & worlds",
  apps: "Apps",
  ai: "AI & data",
  hood: "Under the hood",
};
export const areaKeys = Object.keys(areas) as Area[];

export const person = {
  name: "Amit Kumar Verma",
  handle: "kramit1116",
  email: "kramit1116@gmail.com",
  url: "https://kramit1116.me",
};

export interface Profile { name: string; handle: string; url: string }

export const social: Profile[] = [
  { name: "GitHub", handle: "kramit1116", url: "https://github.com/kramit1116" },
  { name: "LinkedIn", handle: "kramit1116", url: "https://www.linkedin.com/in/kramit1116" },
  { name: "X", handle: "@kramit1116", url: "https://x.com/kramit1116" },
];

export const coding: Profile[] = [
  { name: "LeetCode", handle: "kramit1116", url: "https://leetcode.com/u/kramit1116/" },
  { name: "Codeforces", handle: "kramit1116", url: "https://codeforces.com/profile/kramit1116" },
  { name: "HackerRank", handle: "kramit1116", url: "https://www.hackerrank.com/profile/kramit1116" },
  { name: "Hugging Face", handle: "kramit1116", url: "https://huggingface.co/kramit1116" },
  { name: "Monkeytype", handle: "kramit1116", url: "https://monkeytype.com/profile/kramit1116" },
];

export const tools: { name: string; items: string[] }[] = [
  { name: "Languages", items: ["Python", "TypeScript", "JavaScript", "SQL", "Bash"] },
  { name: "Web", items: ["React", "Next.js", "Vue.js", "FastAPI", "Flask", "Three.js"] },
  { name: "AI and data", items: ["PyTorch", "scikit-learn", "LightGBM", "pandas", "LangGraph", "ONNX Runtime", "MLflow"] },
  { name: "Databases", items: ["PostgreSQL", "SQLite", "Redis", "ClickHouse", "Kafka"] },
  { name: "Tools", items: ["Git", "Linux", "Docker", "Kubernetes", "Prometheus", "Grafana", "Playwright", "pytest"] },
];

export const education = [
  { what: "BS in Data Science", where: "IIT Madras", when: "2024 to now" },
  { what: "B.Sc. Physics (Hons)", where: "Magadh University", when: "2021 to 2024" },
];

export const certificates = [
  { name: "IIT Madras Foundation Certificate", url: "https://drive.google.com/file/d/1q1RajgjYnMVjNpKzLSYAlEghSJQmpsvB/view" },
  { name: "IIT Bombay AI Workshop", url: "https://drive.google.com/file/d/16SP0n3J4D34gL8y5M6iQ1trFwYpoYkwS/view" },
];
