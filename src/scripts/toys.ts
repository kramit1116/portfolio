/** One small model for every project, built from simple shapes. Each stands on y = 0 and fits a 1 by 1 square. */
import { Group, Mesh, MeshStandardMaterial, SphereGeometry, CylinderGeometry, ConeGeometry, TorusGeometry, CapsuleGeometry, LatheGeometry, Vector2, type BufferGeometry } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const C = {
  ink: "#23221f", paper: "#fbfaf5", sand: "#e4ddcc", grey: "#a9a79d", orange: "#ff6b3d", blue: "#3b6cf6", green: "#13a374",
  yellow: "#f6b91a", red: "#dc3f34", sky: "#a9c6ff", mint: "#9fdcc4", peach: "#ffc4a8", brick: "#b5563a", wood: "#b98556", night: "#2b3350", skin: "#c98a5e",
} as const;
type Colour = keyof typeof C;

const materials = new Map<string, MeshStandardMaterial>();
const mat = (c: Colour, glow = 0) => {
  const key = c + glow;
  let m = materials.get(key);
  if (!m) materials.set(key, (m = new MeshStandardMaterial({ color: C[c], roughness: 0.78, metalness: 0, emissive: C[c], emissiveIntensity: glow })));
  return m;
};
type Put = [x?: number, y?: number, z?: number, rx?: number, ry?: number, rz?: number];
const mesh = (g: BufferGeometry, c: Colour, [x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0]: Put = [], glow = 0) => {
  const m = new Mesh(g, mat(c, glow));
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.castShadow = m.receiveShadow = true;
  return m;
};
const box = (w: number, h: number, d: number, c: Colour, p?: Put, r = 0.04) => mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), c, p);
const tube = (r: number, h: number, c: Colour, p?: Put, r2 = r) => mesh(new CylinderGeometry(r2, r, h, 36), c, p);
const ball = (r: number, c: Colour, p?: Put, glow = 0) => mesh(new SphereGeometry(r, 36, 24), c, p, glow);
const cone = (r: number, h: number, c: Colour, p?: Put, n = 36) => mesh(new ConeGeometry(r, h, n), c, p);
const ring = (r: number, t: number, c: Colour, p?: Put, arc = Math.PI * 2) => mesh(new TorusGeometry(r, t, 14, 44, arc), c, p);
const pill = (r: number, l: number, c: Colour, p?: Put) => mesh(new CapsuleGeometry(r, l, 8, 20), c, p);
const spin = (points: [number, number][], c: Colour, p?: Put) => mesh(new LatheGeometry(points.map(([x, y]) => new Vector2(x, y)), 44), c, p);
const of = (...parts: (Mesh | Group)[]) => new Group().add(...parts);
const move = (g: Group, [x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0]: Put) => (g.position.set(x, y, z), g.rotation.set(rx, ry, rz), g);
const times = <T>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i));

const phone = (c: Colour, ...screen: Mesh[]) => of(box(0.46, 0.9, 0.09, "ink", [0, 0.45, 0], 0.08), box(0.39, 0.8, 0.02, c, [0, 0.45, 0.045], 0.05), ...screen);
const laptop = (c: Colour, ...screen: Mesh[]) => of(box(0.86, 0.05, 0.56, "grey", [0, 0.025, 0.14]), box(0.72, 0.012, 0.3, "ink", [0, 0.055, 0.1], 0.005), move(of(box(0.86, 0.58, 0.04, "ink", [0, 0.29, 0]), box(0.78, 0.5, 0.02, c, [0, 0.29, 0.016], 0.02), ...screen), [0, 0.05, -0.14, -0.18]));

export const toys: Record<string, () => Group> = {
  "placement-portal": () => of(
    box(0.9, 0.08, 0.7, "sand", [0, 0.04, 0]), box(0.76, 0.4, 0.5, "paper", [0, 0.28, -0.04]), cone(0.62, 0.24, "orange", [0, 0.6, -0.04, 0, Math.PI / 4, 0], 4),
    ...times(4, (i) => tube(0.04, 0.38, "sand", [-0.27 + i * 0.18, 0.27, 0.26])), box(0.76, 0.06, 0.1, "sand", [0, 0.48, 0.26]),
    tube(0.012, 0.34, "ink", [0, 0.86, -0.04]), box(0.2, 0.12, 0.015, "blue", [0.1, 0.96, -0.04], 0.01)),
  grocery: () => of(
    spin([[0, 0], [0.34, 0], [0.42, 0.42], [0.39, 0.42], [0.31, 0.04], [0, 0.04]], "wood"), ring(0.41, 0.035, "wood", [0, 0.42, 0, Math.PI / 2]), ring(0.4, 0.03, "wood", [0, 0.42, 0], Math.PI),
    ball(0.17, "red", [-0.16, 0.42, 0.1]), ball(0.16, "orange", [0.16, 0.42, 0.12]), ball(0.15, "green", [0.02, 0.44, -0.16]), pill(0.055, 0.3, "yellow", [0.12, 0.56, -0.04, 0.3, 0, 1.1]), pill(0.055, 0.3, "yellow", [0.1, 0.6, 0.04, 0.1, 0.3, 0.9])),
  "hospital-system": () => of(
    box(0.82, 0.62, 0.5, "paper", [0, 0.31, -0.08], 0.07), box(0.44, 0.12, 0.12, "red", [0, 0.42, 0.2], 0.02), box(0.12, 0.44, 0.12, "red", [0, 0.42, 0.2], 0.02),
    box(0.94, 0.06, 0.8, "mint", [0, 0.03, 0.02]), box(0.36, 0.05, 0.3, "green", [0, 0.68, -0.08]), box(0.2, 0.03, 0.05, "paper", [0, 0.71, -0.08], 0.01), box(0.05, 0.03, 0.2, "paper", [0, 0.71, -0.08], 0.01)),
  "invoice-audit-agent": () => of(
    ...times(3, (i) => box(0.6, 0.02, 0.78, "paper", [0.02 * i, 0.02 + i * 0.03, -0.02 * i, 0, 0.12 * i, 0], 0.008)), ...times(4, (i) => box(i === 3 ? 0.2 : 0.4, 0.012, 0.04, "grey", [i === 3 ? -0.05 : 0.03, 0.105, -0.22 + i * 0.12, 0, 0.24, 0], 0.005)),
    ring(0.2, 0.035, "ink", [0.12, 0.42, 0.1, -0.5]), mesh(new CylinderGeometry(0.19, 0.19, 0.02, 36), "sky", [0.12, 0.42, 0.1, Math.PI / 2 - 0.5]), pill(0.035, 0.24, "orange", [0.28, 0.2, 0.2, 0.3, 0, 0.75])),
  climatemind: () => of(
    tube(0.24, 0.05, "wood", [0, 0.025, 0]), tube(0.025, 0.16, "wood", [0, 0.11, 0]), ball(0.32, "blue", [0, 0.52, 0]),
    ball(0.17, "green", [0.18, 0.6, 0.17]), ball(0.15, "green", [-0.2, 0.44, 0.16]), ball(0.13, "green", [0.02, 0.74, 0.12]), ball(0.12, "paper", [0, 0.8, 0]), ball(0.16, "green", [-0.1, 0.58, -0.2]),
    ring(0.4, 0.022, "yellow", [0, 0.52, 0, 0, 0.5, 0.4])),
  "bis-saarthi": () => of(
    box(0.66, 0.14, 0.5, "blue", [0, 0.07, 0]), box(0.62, 0.1, 0.48, "paper", [0.02, 0.07, 0.01], 0.01), box(0.6, 0.12, 0.46, "orange", [0.03, 0.2, 0, 0, 0.14, 0]),
    tube(0.21, 0.07, "yellow", [0, 0.52, 0, Math.PI / 2]), tube(0.15, 0.09, "paper", [0, 0.52, 0, Math.PI / 2]), box(0.05, 0.13, 0.03, "green", [-0.035, 0.49, 0.05, 0, 0, 0.7], 0.01), box(0.05, 0.22, 0.03, "green", [0.045, 0.53, 0.05, 0, 0, -0.6], 0.01)),
  "incident-room": () => of(
    tube(0.32, 0.12, "ink", [0, 0.06, 0]), spin([[0.24, 0], [0.24, 0.26], [0.2, 0.4], [0.1, 0.48], [0, 0.5]], "red", [0, 0.12, 0]), ball(0.1, "yellow", [0, 0.3, 0], 0.6),
    box(0.1, 0.03, 0.26, "yellow", [0.42, 0.5, 0, 0, 0, 0.3]), box(0.1, 0.03, 0.26, "yellow", [-0.42, 0.5, 0, 0, 0, -0.3]), box(0.26, 0.03, 0.08, "yellow", [0, 0.82, 0])),
  "job-market-radar": () => of(
    tube(0.2, 0.06, "ink", [0, 0.03, 0]), tube(0.045, 0.34, "grey", [0, 0.2, 0]),
    move(of(spin([[0, 0], [0.2, 0.03], [0.34, 0.12], [0.4, 0.22], [0.37, 0.22], [0.31, 0.15], [0.18, 0.07], [0, 0.04]], "paper"), tube(0.016, 0.3, "ink", [0, 0.18, 0]), ball(0.05, "orange", [0, 0.34, 0], 0.3)), [0, 0.42, 0, 0.5, 0, -0.75])),
  hyprclaw: () => of(
    laptop("night", box(0.3, 0.03, 0.01, "green", [-0.18, 0.44, 0.03], 0.005), box(0.42, 0.03, 0.01, "grey", [-0.12, 0.36, 0.03], 0.005), box(0.2, 0.03, 0.01, "red", [-0.23, 0.28, 0.03], 0.005)),
    ...times(3, (i) => cone(0.04, 0.22, "orange", [0.14 + i * 0.11, 0.6, -0.16, -0.5, 0, 0.3]))),

  "realtime-fraud-detection": () => of(
    move(of(box(0.84, 0.54, 0.035, "blue", [0, 0.27, 0], 0.05), box(0.84, 0.1, 0.037, "ink", [0, 0.42, 0.002], 0.005), box(0.14, 0.11, 0.04, "yellow", [-0.26, 0.24, 0.005], 0.02), box(0.36, 0.035, 0.04, "paper", [-0.14, 0.1, 0.003], 0.01)), [0, 0.06, 0, -0.35, 0.2, 0]),
    box(0.7, 0.06, 0.34, "sand", [0, 0.03, 0.04]), ball(0.1, "red", [0.36, 0.62, 0.0], 0.35)),
  "co2-emissions-power-bi": () => of(
    box(0.94, 0.06, 0.6, "sand", [0, 0.03, 0]), box(0.17, 0.2, 0.2, "sky", [-0.34, 0.16, 0.08]), box(0.17, 0.34, 0.2, "blue", [-0.12, 0.23, 0.08]), box(0.17, 0.52, 0.2, "orange", [0.1, 0.32, 0.08]),
    tube(0.13, 0.5, "brick", [0.34, 0.31, 0], 0.085), ring(0.088, 0.018, "paper", [0.34, 0.5, 0, Math.PI / 2]), ball(0.09, "grey", [0.36, 0.65, 0]), ball(0.12, "grey", [0.27, 0.78, 0.02]), ball(0.09, "grey", [0.14, 0.86, 0])),
  "defect-inspection-service": () => of(
    box(0.86, 0.1, 0.44, "grey", [0, 0.05, 0]), ...times(3, (i) => box(0.2, 0.18, 0.24, i === 1 ? "peach" : "sand", [-0.28 + i * 0.28, 0.19, 0])), box(0.08, 0.02, 0.14, "red", [0, 0.285, 0, 0, 0.5, 0], 0.005),
    box(0.06, 0.8, 0.06, "ink", [0, 0.4, -0.3]), box(0.06, 0.06, 0.36, "ink", [0, 0.8, -0.14]), tube(0.09, 0.14, "blue", [0, 0.7, 0], 0.06)),
  "lowres-speech-recognition": () => of(
    tube(0.24, 0.05, "ink", [0, 0.025, 0]), tube(0.022, 0.32, "grey", [0, 0.2, 0]), ring(0.22, 0.022, "grey", [0, 0.56, 0, 0, 0, Math.PI], Math.PI), pill(0.15, 0.24, "blue", [0, 0.62, 0]), ...times(3, (i) => ring(0.151, 0.01, "sky", [0, 0.6 + i * 0.08, 0, Math.PI / 2]))),
  "two-stage-recommender": () => of(...times(5, (i) => box(0.34, 0.56, 0.03, (["sky", "blue", "peach", "orange", "yellow"] as Colour[])[i], [-0.24 + i * 0.12, 0.3 + (i === 2 ? 0.16 : 0), 0.18 - i * 0.09, -0.12, 0.35, 0])), cone(0.07, 0.12, "paper", [0.02, 0.48, 0.07, 0, 0, -Math.PI / 2], 3), box(0.9, 0.05, 0.6, "sand", [0, 0.025, 0])),
  "small-model-training": () => of(
    box(0.9, 0.05, 0.6, "sand", [0, 0.025, 0]), box(0.44, 0.62, 0.44, "grey", [0.18, 0.36, -0.04], 0.05), ball(0.03, "ink", [0.08, 0.48, 0.18]), ball(0.03, "ink", [0.24, 0.48, 0.18]), box(0.18, 0.18, 0.18, "blue", [-0.26, 0.14, 0.1], 0.03), ball(0.016, "paper", [-0.3, 0.17, 0.19]), ball(0.016, "paper", [-0.23, 0.17, 0.19]), box(0.05, 0.1, 0.04, "red", [-0.38, 0.2, 0.12, 0, 0, 0.6], 0.015)),
  "comment-classifier": () => of(
    ...([["orange", -0.2, 0.62, -0.12], ["yellow", 0.2, 0.66, -0.16], ["green", -0.16, 0.26, 0.12], ["blue", 0.22, 0.28, 0.1]] as [Colour, number, number, number][]).flatMap(([c, x, y, z]) => [box(0.38, 0.26, 0.14, c, [x, y, z], 0.07), cone(0.06, 0.12, c, [x - 0.09, y - 0.15, z, Math.PI, 0, 0.3], 4), ...times(3, (i) => ball(0.025, "paper", [x - 0.09 + i * 0.09, y, z + 0.07]))])),
  "smart-mcq-solver": () => of(
    box(0.66, 0.9, 0.05, "wood", [0, 0.46, 0, -0.12], 0.04), box(0.56, 0.74, 0.02, "paper", [0, 0.43, 0.04, -0.12], 0.01), box(0.2, 0.07, 0.07, "ink", [0, 0.88, -0.04, -0.12], 0.02),
    ...times(5, (i) => tube(0.045, 0.02, i === 2 ? "blue" : "sand", [-0.18, 0.7 - i * 0.135, 0.022 + i * 0.016, Math.PI / 2 - 0.12])), ...times(5, (i) => box(0.28 - (i % 3) * 0.05, 0.03, 0.01, "grey", [0.07 - (i % 3) * 0.025, 0.7 - i * 0.135, 0.022 + i * 0.016, -0.12], 0.004))),

  "llm-inference-engine": () => of(
    box(0.78, 0.2, 0.52, "ink", [0, 0.1, 0]), ...times(4, (i) => tube(0.09, 0.3, "green", [-0.27 + i * 0.18, 0.32, -0.06])), ...times(4, (i) => tube(0.055, [0.1, 0.24, 0.16, 0.3][i], "paper", [-0.27 + i * 0.18, 0.47 + [0.05, 0.12, 0.08, 0.15][i], -0.06])),
    mesh(new TorusGeometry(0.13, 0.045, 12, 8), "yellow", [0.12, 0.18, 0.28]), ring(0.08, 0.03, "grey", [-0.12, 0.16, 0.28])),
  "mcp-gateway": () => of(
    box(0.9, 0.06, 0.4, "sand", [0, 0.03, 0]), box(0.18, 0.7, 0.22, "green", [-0.32, 0.38, 0]), box(0.18, 0.7, 0.22, "green", [0.32, 0.38, 0]), box(0.9, 0.12, 0.26, "ink", [0, 0.78, 0]),
    ...times(4, (i) => tube(0.018, 0.62, "grey", [-0.16 + i * 0.107, 0.38, 0])), box(0.17, 0.14, 0.07, "yellow", [0, 0.34, 0.08], 0.02), ring(0.055, 0.018, "yellow", [0, 0.42, 0.08], Math.PI)),
  "agent-trace-evals": () => of(
    box(0.8, 0.34, 0.46, "orange", [0, 0.23, 0], 0.09), box(0.82, 0.08, 0.48, "paper", [0, 0.28, 0], 0.02), tube(0.1, 0.24, "ink", [-0.26, 0.5, 0, 0, 0, 0]), box(0.24, 0.05, 0.05, "ink", [0.14, 0.45, 0], 0.02), box(0.9, 0.05, 0.54, "sand", [0, 0.025, 0]), ball(0.035, "green", [0.28, 0.16, 0.235], 0.8)),
  "mini-docker": () => of(
    pill(0.2, 0.42, "blue", [0, 0.22, 0, 0, 0, Math.PI / 2]), box(0.1, 0.06, 0.3, "blue", [0.42, 0.4, 0, 0, 0, 0.7], 0.03), ball(0.024, "paper", [-0.32, 0.27, 0.13]), ...times(3, (i) => box(0.17, 0.13, 0.22, (["orange", "yellow", "green"] as Colour[])[i], [-0.2 + i * 0.19, 0.47, 0], 0.015)), ...times(2, (i) => box(0.17, 0.13, 0.22, (["mint", "red"] as Colour[])[i], [-0.1 + i * 0.19, 0.61, 0], 0.015))),

  "scam-school": () => of(phone("night", ball(0.11, "skin", [0, 0.55, 0.06]), box(0.24, 0.05, 0.1, "red", [0, 0.64, 0.09], 0.02), box(0.16, 0.035, 0.03, "ink", [0, 0.51, 0.16], 0.015), ball(0.045, "red", [0, 0.17, 0.07], 0.3)), box(0.6, 0.05, 0.4, "yellow", [0, 0.0, 0])),
  "other-laws": () => of(
    spin([[0, 0], [0.42, 0], [0.38, 0.08], [0.2, 0.14], [0, 0.17]], "green"), box(0.05, 0.3, 0.05, "wood", [-0.24, 0.24, 0.05]), box(0.04, 0.18, 0.04, "wood", [-0.3, 0.44, 0.05, 0, 0, 0.5]), box(0.04, 0.18, 0.04, "wood", [-0.18, 0.44, 0.05, 0, 0, -0.5]),
    ...times(7, (i) => { const t = i / 6; return ball(i === 6 ? 0.075 : 0.026, i === 6 ? "orange" : "yellow", [-0.16 + t * 0.5 - Math.sin(t * Math.PI * 2) * 0.12, 0.5 + Math.sin(t * Math.PI) * 0.36, 0.05]); })),
  "nalanda-walk": () => of(
    ...times(4, (i) => box(0.94 - i * 0.18, 0.13, 0.76 - i * 0.15, i % 2 ? "sand" : "brick", [0, 0.065 + i * 0.13, 0], 0.012)), box(0.22, 0.3, 0.2, "brick", [0, 0.67, 0], 0.015), cone(0.18, 0.16, "brick", [0, 0.9, 0, 0, Math.PI / 4, 0], 4), ...times(5, (i) => box(0.2, 0.05, 0.08, "sand", [0, 0.06 + i * 0.1, 0.44 - i * 0.075], 0.008))),
  "follow-the-bell": () => of(
    spin([[0, 0.52], [0.09, 0.51], [0.15, 0.45], [0.18, 0.3], [0.22, 0.17], [0.32, 0.05], [0.33, 0], [0, 0]], "yellow", [0, 0.2, 0]), ball(0.08, "ink", [0, 0.17, 0]), ring(0.065, 0.026, "yellow", [0, 0.77, 0]),
    ...times(2, (i) => ring(0.42 + i * 0.09, 0.014, i ? "sky" : "blue", [0, 0.36, 0, 0, 0, -0.55], 1.1)), ...times(2, (i) => ring(0.42 + i * 0.09, 0.014, i ? "sky" : "blue", [0, 0.36, 0, 0, 0, Math.PI - 0.55], 1.1))),
};
export const plain = () => of(box(0.5, 0.5, 0.5, "grey", [0, 0.25, 0], 0.08));
export const toy = (id: string) => (toys[id] ?? plain)();
