/** The four blocks on the home page, with a small model for every project. Drag to turn, point at one to see what it is, click to open it. */
import { Color, Group, Mesh, MeshStandardMaterial, Raycaster, Vector2, Vector3 } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { toy } from "./toys";
import { calm, isDark, onTheme, stage } from "./stage";

interface Item { id: string; name: string; hook: string; href: string; area: string }
interface Block { area: string; group: Group; x: number; z: number; w: number; d: number; y: number; lift: number; top: MeshStandardMaterial }
interface Toy { item: Item; group: Group; block: Block; up: number; turn: number; x: number; z: number; born: number }

const STEP = 1.34, GAP = 0.16, THICK = 0.5;
// Where each block stands, in steps: column, row, columns wide, rows deep, height. The front blocks are lower, so nothing hides behind another.
const PLAN: Record<string, [number, number, number, number, number]> = { play: [0, 0, 2, 3, 1.5], apps: [2, 0, 4, 3, 1.05], hood: [0, 3, 2, 2, 0], ai: [2, 3, 4, 2, 0.5] };
const COLOURS: Record<string, string> = { play: "#f6b91a", apps: "#ff6b3d", ai: "#3b6cf6", hood: "#13a374" };
const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 4);
const near = (from: number, to: number, speed: number, dt: number) => to + (from - to) * Math.exp(-speed * dt);

export function shelf(root: HTMLElement, onPick: (area: string) => void) {
  const canvas = root.querySelector("canvas")!;
  const tag = root.querySelector<HTMLElement>(".tag")!;
  const items: Item[] = JSON.parse(root.dataset.items!);
  const s = stage(canvas, { reach: 7 });
  const world = new Group();
  s.scene.add(world);
  const still = calm() || location.search.includes("still"); // ?still is for taking the pictures

  const blocks: Block[] = Object.entries(PLAN).map(([area, [c, r, w, d, y]]) => {
    const group = new Group();
    const W = w * STEP - GAP, D = d * STEP - GAP;
    const x = (c + w / 2 - 3) * STEP, z = (r + d / 2 - 2.5) * STEP;
    const side = new Mesh(new RoundedBoxGeometry(W, THICK, D, 4, 0.16), new MeshStandardMaterial({ color: COLOURS[area], roughness: 0.75 }));
    side.position.y = -THICK / 2 - 0.05;
    const top = new MeshStandardMaterial({ roughness: 0.95 });
    const lid = new Mesh(new RoundedBoxGeometry(W, 0.14, D, 4, 0.07), top);
    lid.position.y = -0.07;
    for (const m of [side, lid]) { m.castShadow = m.receiveShadow = true; m.userData.area = area; group.add(m); }
    group.position.set(x, y, z);
    world.add(group);
    return { area, group, x, z, w: W, d: D, y, lift: 0, top };
  });

  const toys: Toy[] = [];
  for (const b of blocks) {
    const [, , w, d] = PLAN[b.area];
    const mine = items.filter((i) => i.area === b.area);
    mine.forEach((item, i) => {
      // Fill from the back; a last, shorter row spreads out over the width.
      const row = Math.floor(i / w), inRow = Math.min(w, mine.length - row * w), rows = Math.ceil(mine.length / w);
      const x = ((i % w) + 0.5 - inRow / 2) * ((b.w + GAP) / Math.max(inRow, w === 2 ? 2 : 3)) * (inRow === w ? 1 : 0.94);
      const z = (row + 0.5 - rows / 2) * Math.min(STEP * 1.15, (b.d + GAP) / rows);
      const group = toy(item.id);
      group.position.set(x, 0, z);
      group.traverse((o) => { o.userData.toy = toys.length; });
      b.group.add(group);
      toys.push({ item, group, block: b, up: 0, turn: 0, x, z, born: 0.25 + toys.length * 0.035 + Math.random() * 0.1 });
    });
  }
  const floor = s.ground(60, 0.16);
  floor.position.y = -THICK - 0.32;
  s.scene.add(floor);

  const paint = () => {
    const dark = isDark();
    s.theme(dark);
    for (const b of blocks) b.top.color.set(dark ? "#6a675c" : "#fbfaf5");
    (floor.material as { opacity: number }).opacity = dark ? 0.45 : 0.16;
  };
  paint();

  // Camera: an angle around the shelf, a point it looks at and how much fits in the picture. All of them glide to their goals.
  const HOME = { x: 0.1, y: 0.55, z: 0.1, tall: 8.9 };
  const view = { ...HOME, around: -0.62, above: 0.62 };
  const goal = { ...view };
  let area = "all", time = still ? 9 : 0, last = 0, hover = -1, drag: { x: number; y: number; around: number; above: number; moved: boolean } | null = null, sway = { x: 0, y: 0 };
  const look = new Vector3(), colour = new Color();

  const focus = (to: string) => {
    area = to;
    const b = blocks.find((k) => k.area === to);
    if (b) Object.assign(goal, { x: b.x, y: b.y + 0.7, z: b.z, tall: Math.max(4.4, Math.max(b.w, b.d) * 1.12) });
    else Object.assign(goal, HOME);
    wake();
  };

  const step = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    time += dt;
    for (const k of ["x", "y", "z", "tall", "around", "above"] as const) view[k] = still ? goal[k] : near(view[k], goal[k], drag ? 18 : 5, dt);
    const a = view.around + sway.x * 0.05, e = view.above + sway.y * 0.03;
    look.set(view.x, view.y, view.z);
    s.camera.position.set(look.x + Math.sin(a) * Math.cos(e) * 30, look.y + Math.sin(e) * 30, look.z + Math.cos(a) * Math.cos(e) * 30);
    s.camera.lookAt(look);
    s.fit(view.tall, view.tall * 1.2);
    for (const b of blocks) {
      b.lift = near(b.lift, area === "all" ? 0 : area === b.area ? 0.28 : -0.45, still ? 99 : 6, dt);
      b.group.position.y = b.y + b.lift - (1 - ease(time / 1.1)) * (3 + b.y * 2);
    }
    toys.forEach((t, i) => {
      const on = i === hover, p = ease((time - t.born) / 0.9);
      t.up = near(t.up, on ? 0.34 : 0, 11, dt);
      t.turn = on && !still ? t.turn + dt * 1.6 : near(t.turn, Math.round(t.turn / (Math.PI * 2)) * Math.PI * 2, 6, dt);
      t.group.position.y = t.up + (1 - p) * 4.5 + (still ? 0 : Math.max(0, Math.sin(p * Math.PI * 2.2)) * (1 - p) * 0.8);
      t.group.scale.setScalar(Math.max(0.001, p) * (1 + t.up * 0.45));
      t.group.rotation.y = t.turn + (still ? 0 : Math.sin(time * 0.9 + i * 1.7) * 0.05);
    });
    s.draw();
    if (hover >= 0) place();
  };

  const place = () => {
    const t = toys[hover];
    look.setFromMatrixPosition(t.group.matrixWorld);
    look.y += 1.05;
    look.project(s.camera);
    const x = ((look.x + 1) / 2) * canvas.clientWidth, y = ((1 - look.y) / 2) * canvas.clientHeight;
    tag.style.transform = `translate(${Math.min(canvas.clientWidth - 130, Math.max(130, x))}px, ${Math.max(78, y)}px) translate(-50%, -100%)`;
  };

  // Runs only while it can be seen.
  let running = false, seen = true;
  const loop = (now: number) => {
    if (!running) return;
    step(now);
    if (still) running = false; else requestAnimationFrame(loop);
  };
  const wake = () => { if (!running && seen && !document.hidden) { running = true; last = performance.now(); requestAnimationFrame(loop); } };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); else running = false; }).observe(canvas);
  document.addEventListener("visibilitychange", () => { if (document.hidden) running = false; else wake(); });
  new ResizeObserver(wake).observe(canvas);
  onTheme(() => { paint(); wake(); });

  const ray = new Raycaster(), at = new Vector2();
  const under = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    at.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
    ray.setFromCamera(at, s.camera);
    return ray.intersectObjects(world.children, true)[0]?.object.userData as { toy?: number; area?: string } | undefined;
  };
  const point = (i: number) => {
    if (i === hover) return;
    hover = i;
    tag.hidden = i < 0;
    canvas.style.cursor = i < 0 ? "" : "pointer";
    if (i >= 0) {
      const { item } = toys[i];
      tag.querySelector("strong")!.textContent = item.name;
      tag.querySelector("span")!.textContent = item.hook;
      tag.style.setProperty("--c", `#${colour.set(COLOURS[item.area]).getHexString()}`);
    }
    wake();
  };
  canvas.addEventListener("pointerdown", (e) => {
    drag = { x: e.clientX, y: e.clientY, around: goal.around, above: goal.above, moved: false };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (drag) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.hypot(dx, dy) > 6) drag.moved = true;
      if (drag.moved) {
        goal.around = drag.around - dx * 0.006;
        if (e.pointerType === "mouse") goal.above = Math.min(1.15, Math.max(0.3, drag.above + dy * 0.004));
        point(-1);
        wake();
      }
      return;
    }
    if (e.pointerType !== "mouse") return;
    const r = canvas.getBoundingClientRect();
    sway = { x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 };
    point(under(e)?.toy ?? -1);
    wake();
  });
  canvas.addEventListener("pointerup", (e) => {
    const was = drag;
    drag = null;
    if (was?.moved) return;
    const hit = under(e);
    if (hit?.toy !== undefined) {
      if (e.pointerType === "mouse" || hit.toy === hover) location.href = toys[hit.toy].item.href;
      else point(hit.toy);
    } else {
      point(-1);
      onPick(hit?.area && hit.area !== area ? hit.area : "all");
    }
  });
  canvas.addEventListener("pointercancel", () => { drag = null; });
  canvas.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") { point(-1); sway = { x: 0, y: 0 }; wake(); } });

  wake();
  return { focus, step: (seconds: number) => { time = seconds; step(performance.now()); } };
}
