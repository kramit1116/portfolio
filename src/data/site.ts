export type Area = "llm-ai" | "ml-systems" | "full-stack";

export const areas: Record<Area, string> = {
  "llm-ai": "LLM & AI engineering",
  "ml-systems": "ML systems & MLOps",
  "full-stack": "Full stack & real time",
};

export const person = {
  name: "Amit Kumar Verma",
  handle: "kramit1116",
  email: "kramit1116@gmail.com",
  url: "https://kramit1116.me",
  roles: ["ML Engineer", "AI / LLM Engineer", "GenAI Engineer", "Full-Stack Engineer"],
  now: "Fine-tuning a small language model with SFT and DPO, and building speech recognition for a low-resource language.",
};

export const profiles = [
  { name: "GitHub", handle: "kramit1116", url: "https://github.com/kramit1116" },
  { name: "LinkedIn", handle: "amit-kumar-verma", url: "https://www.linkedin.com/in/amit-kumar-verma-a34511273" },
  { name: "X", handle: "@kramit1116", url: "https://x.com/kramit1116" },
  { name: "Hugging Face", handle: "kramit1116", url: "https://huggingface.co/kramit1116" },
  { name: "LeetCode", handle: "kramit1116", url: "https://leetcode.com/u/kramit1116/" },
  { name: "Codeforces", handle: "kramit1116", url: "https://codeforces.com/profile/kramit1116" },
  { name: "HackerRank", handle: "kramit1116", url: "https://www.hackerrank.com/profile/kramit1116" },
  { name: "Monkeytype", handle: "kramit1116", url: "https://monkeytype.com/profile/kramit1116" },
];

export const education = [
  { what: "B.S. Data Science and Applications", where: "IIT Madras", when: "2024 – now", note: "Diploma level, continuing to the BSc" },
  { what: "B.Sc. Physics (Honours)", where: "Magadh University, Bodh Gaya", when: "2021 – 2024", note: "Graduated with honours" },
  { what: "Senior Secondary (PCM)", where: "BSEB", when: "2021", note: "85.8%" },
  { what: "Secondary", where: "BSEB", when: "2019", note: "88.6%" },
];

export const certificates = [
  { name: "IIT Madras Foundation Certificate", url: "https://drive.google.com/file/d/1q1RajgjYnMVjNpKzLSYAlEghSJQmpsvB/view" },
  { name: "IIT Bombay AI Workshop", url: "https://drive.google.com/file/d/16SP0n3J4D34gL8y5M6iQ1trFwYpoYkwS/view" },
];

export const earlier = [
  {
    name: "HyprClaw",
    url: "https://github.com/kramit1116/HyprClaw",
    text: "A terminal AI coding agent in TypeScript and Bun. Every file change is shown as a diff and goes through pending, approved, executed. Also runs as a Telegram bot.",
  },
  {
    name: "mini-docker",
    url: "https://github.com/kramit1116/mini-docker",
    text: "A container runtime in Bash with no Docker daemon: six kernel namespaces, pivot_root and cgroup limits.",
  },
  {
    name: "Placement Portal",
    url: "https://github.com/kramit1116/Placement-Portal-V1",
    text: "A three-role placement platform, Flask and SQLite in v1, Vue.js, Celery and Redis in v2. Graded S in both of IIT Madras's Modern Application Development courses.",
  },
  {
    name: "Comment Category Prediction",
    url: "https://github.com/kramit1116/MLP-Project",
    text: "TF-IDF and LightGBM text classifier: 0.834 macro-F1 on an imbalanced four-class dataset.",
  },
  {
    name: "ClimateMind",
    url: "https://climate-mind.vercel.app/",
    text: "Climate data visualisation with a policy simulator and a 3D Earth view.",
  },
];

/** Read at build time; the fallback is the value on the profile on 2026-12-18. */
export async function typingSpeed(): Promise<{ wpm: number; live: boolean }> {
  try {
    const r = await fetch("https://api.monkeytype.com/users/kramit1116/profile", { signal: AbortSignal.timeout(5000) });
    const body = await r.json();
    const runs: { wpm: number }[] = body?.data?.personalBests?.time?.["60"] ?? [];
    const best = Math.max(...runs.map((x) => x.wpm));
    if (Number.isFinite(best) && best > 0) return { wpm: Math.round(best), live: true };
  } catch {
    /* offline build: use the fallback */
  }
  return { wpm: 82, live: false };
}
