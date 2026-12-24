/** Lights, renderer and camera shared by the shelf on the home page and the single models elsewhere. */
import { Color, DirectionalLight, HemisphereLight, Mesh, NeutralToneMapping, OrthographicCamera, PCFShadowMap, PlaneGeometry, Scene, ShadowMaterial, WebGLRenderer } from "three";

export function stage(canvas: HTMLCanvasElement, { shadow = 2048, reach = 5 } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.toneMapping = NeutralToneMapping;
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 80);
  const sky = new HemisphereLight(new Color("#ffffff"), new Color("#cbbfa9"), 2.35);
  const sun = new DirectionalLight(new Color("#fff1dc"), 2.15);
  sun.position.set(-4, 9, 5.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(shadow, shadow);
  sun.shadow.radius = 5;
  sun.shadow.normalBias = 0.02;
  Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 0.5, far: 30 });
  scene.add(sky, sun, sun.target);

  /** Sizes the drawing to the element. `tall` is how many units fit in its height, or its width if that is narrower than `wide` allows. */
  const fit = (tall: number, wide = tall) => {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    const half = Math.max(tall, wide / (w / h)) / 2;
    Object.assign(camera, { left: (-half * w) / h, right: (half * w) / h, top: half, bottom: -half });
    camera.updateProjectionMatrix();
  };
  const ground = (size: number, strength = 0.2) => {
    const m = new Mesh(new PlaneGeometry(size, size), new ShadowMaterial({ opacity: strength }));
    m.rotation.x = -Math.PI / 2;
    m.receiveShadow = true;
    return m;
  };
  /** Daylight, or a dim room in the dark theme. */
  const theme = (dark: boolean) => {
    sky.intensity = dark ? 1.7 : 2.35;
    sky.color.set(dark ? "#b9c6ee" : "#ffffff");
    sun.intensity = dark ? 2.3 : 2.15;
    sun.color.set(dark ? "#ffd9a8" : "#fff1dc");
  };
  return { renderer, scene, camera, sun, fit, ground, theme, draw: () => renderer.render(scene, camera) };
}
export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export const isDark = () => document.documentElement.dataset.theme === "dark";
/** Calls back when the light/dark button is used. */
export const onTheme = (f: () => void) => new MutationObserver(f).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
