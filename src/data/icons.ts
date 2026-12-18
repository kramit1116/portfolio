import * as si from "simple-icons";

export interface Icon {
  /** Symbol in /icons.svg, the one file every page's icons come from (src/pages/icons.svg.ts). */
  id: string;
  /** Brand colour, adjusted so it shows on the light and the dark background. */
  light: string;
  dark: string;
}

const brands: Record<string, si.SimpleIcon> = {
  Python: si.siPython, TypeScript: si.siTypescript, JavaScript: si.siJavascript, Bash: si.siGnubash, HTML: si.siHtml5, CSS: si.siCss,
  React: si.siReact, "Next.js": si.siNextdotjs, "Vue.js": si.siVuedotjs, FastAPI: si.siFastapi, Flask: si.siFlask, "Three.js": si.siThreedotjs,
  D3: si.siD3, PyTorch: si.siPytorch, "scikit-learn": si.siScikitlearn, pandas: si.siPandas, LangGraph: si.siLanggraph,
  "ONNX Runtime": si.siOnnx, MLflow: si.siMlflow, PostgreSQL: si.siPostgresql, pgvector: si.siPostgresql, SQLite: si.siSqlite,
  Redis: si.siRedis, ClickHouse: si.siClickhouse, Kafka: si.siApachekafka, Git: si.siGit, Linux: si.siLinux, Docker: si.siDocker,
  "Docker Compose": si.siDocker, Kubernetes: si.siKubernetes, "Kubernetes and KEDA": si.siKubernetes, Prometheus: si.siPrometheus,
  "Prometheus and Grafana": si.siPrometheus, Grafana: si.siGrafana, pytest: si.siPytest, Bun: si.siBun, Celery: si.siCelery,
  OpenTelemetry: si.siOpentelemetry, Jinja2: si.siJinja, "MCP SDK": si.siModelcontextprotocol,
  PyJWT: si.siJsonwebtokens, HAProxy: si.siHaproxy, tokenizers: si.siHuggingface, safetensors: si.siHuggingface,
  GitHub: si.siGithub, X: si.siX, LeetCode: si.siLeetcode, Codeforces: si.siCodeforces, HackerRank: si.siHackerrank,
  "Hugging Face": si.siHuggingface, Monkeytype: si.siMonkeytype,
};

const INK = "var(--ink)";
const own: Record<string, { d: string; hex: string }> = {
  SQL: { hex: "#3B6CF6", d: "M4 6c0-1.700 3.600-3 8-3s8 1.300 8 3-3.600 3-8 3-8-1.300-8-3zM4 6v12c0 1.700 3.600 3 8 3s8-1.300 8-3V6M4 12c0 1.700 3.600 3 8 3s8-1.300 8-3" },
  LightGBM: { hex: "#13A374", d: "M12 4v5M12 9H6v5M12 9h6v5M6 14H3.500v4M6 14h2.500v4M18 14h-2.500v4M18 14h2.500v4" },
  Playwright: { hex: "#2EAD33", d: "M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 8.500h18M9 14l2.200 2.200L15.500 12" },
  LinkedIn: { hex: "#0A66C2", d: "M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2zM4 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" },
  Email: { hex: "", d: "M4 5h16a1.500 1.500 0 0 1 1.500 1.500v11A1.500 1.500 0 0 1 20 19H4a1.500 1.500 0 0 1-1.500-1.500v-11A1.500 1.500 0 0 1 4 5zM3 7l9 6.500L21 7" },
};
own.SQLAlchemy = { ...own.SQL, hex: "#D71F00" };
const other = { hex: "", d: "M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9" };

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const lum = (c: number[]) => {
  const [r, g, b] = c.map((v) => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

/** Mix towards black or white until the icon is visible on bg. Near-black and grey logos use the text colour. */
function fit(hex: string, bg: string, towards: number, contrast: number) {
  if (!hex) return INK;
  let c = rgb(hex);
  if (Math.max(...c) - Math.min(...c) < 24) return INK;
  const b = lum(rgb(bg));
  for (let i = 0; i < 20 && ratio(lum(c), b) < contrast; i++) c = c.map((v) => v + (towards - v) * 0.1);
  return `rgb(${c.map(Math.round).join(" ")})`;
}

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export function icon(name: string): Icon {
  const hex = brands[name] ? `#${brands[name].hex}` : (own[name] ?? other).hex;
  return { id: brands[name] || own[name] ? slug(name) : "other", light: fit(hex, "#EDEDE9", 0, 2.4), dark: fit(hex, "#121211", 255, 4.5) };
}

/** Brand icons are filled; the ones drawn here, for tools Simple Icons lacks, are outlines. */
export const sprite = () => {
  const line = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
  const symbol = (id: string, d: string, attrs: string) => `<symbol id="${id}" viewBox="0 0 24 24"><path d="${d}" ${attrs}/></symbol>`;
  return `<svg xmlns="http://www.w3.org/2000/svg">${[
    ...Object.entries(brands).map(([n, b]) => symbol(slug(n), b.path, 'fill="currentColor"')),
    ...Object.entries(own).map(([n, o]) => symbol(slug(n), o.d, line)),
    symbol("other", other.d, line),
  ].join("")}</svg>`;
};
