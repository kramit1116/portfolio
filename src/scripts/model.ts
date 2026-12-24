/** One model on a tile: turns slowly, and follows a drag. */
import { Raycaster, Vector2 } from "three";
import { toy } from "./toys";
import { calm, onTheme, isDark, stage } from "./stage";

export function model(canvas: HTMLCanvasElement, id: string) {
  const s = stage(canvas, { reach: 1.5, shadow: 1024 });
  const t = toy(id);
  const floor = s.ground(9, 0.16);
  s.scene.add(t, floor);
  s.camera.position.set(-5.8, 6, 8.2);
  s.camera.lookAt(0, 0.38, 0);
  const still = calm();
  let turn = 0, speed = still ? 0 : 0.35, hop = 0, drag: { x: number; turn: number; t: number } | null = null, last = 0, running = false, seen = true;
  const draw = () => {
    t.rotation.y = turn;
    t.position.y = Math.abs(Math.sin(hop * Math.PI)) * 0.22 * (hop > 0 ? 1 : 0);
    s.fit(1.42 / 0.8);
    s.draw();
  };
  const loop = (now: number) => {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!drag) { speed += ((still ? 0 : 0.35) - speed) * Math.min(1, dt * 1.6); turn += speed * dt; }
    if (hop > 0) hop = Math.max(0, hop - dt * 2.4);
    draw();
    if (still && !drag && Math.abs(speed) < 0.01 && hop === 0) running = false; else requestAnimationFrame(loop);
  };
  const wake = () => { if (!running && seen && !document.hidden) { running = true; last = performance.now(); requestAnimationFrame(loop); } };
  const paint = () => { s.theme(isDark()); (floor.material as { opacity: number }).opacity = isDark() ? 0.4 : 0.16; wake(); };
  canvas.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, turn, t: performance.now() }; canvas.setPointerCapture(e.pointerId); wake(); });
  canvas.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const next = drag.turn + (e.clientX - drag.x) * 0.012;
    speed = Math.max(-9, Math.min(9, (next - turn) * 40));
    turn = next;
  });
  const ray = new Raycaster(), at = new Vector2();
  canvas.addEventListener("pointerup", (e) => {
    if (drag && Math.abs(e.clientX - drag.x) < 5) {
      const r = canvas.getBoundingClientRect();
      ray.setFromCamera(at.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), s.camera);
      if (!still && ray.intersectObject(t, true).length) hop = 1;
    }
    drag = null;
  });
  canvas.addEventListener("pointercancel", () => { drag = null; });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); else running = false; }).observe(canvas);
  document.addEventListener("visibilitychange", () => { if (document.hidden) running = false; else wake(); });
  new ResizeObserver(wake).observe(canvas);
  onTheme(paint);
  paint();
}
