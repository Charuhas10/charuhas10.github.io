import {
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from "three";
import { createInfiniteGridMaterial } from "./infiniteGridMaterial.js";
import { createLogoTexture } from "./logoTexture.js";

const CAMERA_Z = 100;
const FAR = 300;
const GRID_Y = 10;
const GRID_CELL = 5;
const LOGO_Z = 70;
const LOGO_W = 12.74;
const LOGO_H = 6.82;
const SCROLL_SPEED = 0.6; // grid cells per second (one cell = 5 world units)
const MAX_DT = 0.1;
const PARALLAX_X = 5;
const PARALLAX_Y = 2;
const ORIGIN = new Vector3(0, 0, 0);

/** True when the browser can create a WebGL2 context. */
export function supportsWebGL() {
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
}

/**
 * Framework-agnostic backdrop: two endless scrolling grids (floor + ceiling) and a logo
 * plane that always faces a mouse-following camera.
 *
 * @param {HTMLElement} container
 * @param {{
 *   colors: { grid: string, fill: string },
 *   logo: { text: string, tag: string },
 *   reducedMotion: boolean,
 *   onContextLost?: () => void,
 *   onContextRestored?: () => void,
 * }} opts
 */
export function createScene(
  container,
  { colors, logo, reducedMotion, onContextLost, onContextRestored }
) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = SRGBColorSpace;
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  container.appendChild(canvas);

  const scene = new Scene();
  const camera = new PerspectiveCamera(50, 1, 1, FAR);
  camera.position.set(0, 0, CAMERA_Z);
  camera.lookAt(ORIGIN);
  const target = camera.position.clone();

  const gridGeometry = new PlaneGeometry(2, 2);
  const grids = [-GRID_Y, GRID_Y].map((y) => {
    const mesh = new Mesh(
      gridGeometry,
      createInfiniteGridMaterial({ size: GRID_CELL, color: colors.grid, distance: FAR })
    );
    mesh.position.y = y;
    mesh.frustumCulled = false;
    scene.add(mesh);
    return mesh;
  });

  const logoTexture = createLogoTexture({
    text: logo.text,
    tag: logo.tag,
    color: colors.grid,
    fill: colors.fill,
    onUpdate: () => renderOnce(),
  });
  logoTexture.texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const logoGeometry = new PlaneGeometry(1, 1);
  const logoMaterial = new MeshBasicMaterial({
    map: logoTexture.texture,
    transparent: true,
    side: DoubleSide,
    depthWrite: false,
  });
  const logoMesh = new Mesh(logoGeometry, logoMaterial);
  logoMesh.position.set(0, 0, LOGO_Z);
  logoMesh.renderOrder = 1;
  scene.add(logoMesh);

  let width = 1;
  let height = 1;
  let scroll = 0;
  let last = 0;
  let reduced = reducedMotion;
  let running = false;
  let disposed = false;

  function render() {
    logoMesh.lookAt(camera.position);
    renderer.render(scene, camera);
  }

  function renderOnce() {
    if (!disposed && !running) render();
  }

  function tick(now) {
    const dt = last ? Math.min((now - last) / 1000, MAX_DT) : 0;
    last = now;
    scroll = (scroll + SCROLL_SPEED * dt) % 1;
    grids.forEach((g) => {
      g.material.uniforms.uTime.value = scroll;
    });
    // Frame-rate independent easing toward the pointer target.
    camera.position.lerp(target, 1 - Math.pow(0.002, dt));
    camera.lookAt(ORIGIN);
    render();
  }

  function start() {
    if (running || reduced || disposed || document.hidden) return;
    running = true;
    last = 0;
    renderer.setAnimationLoop(tick);
  }

  function stop() {
    running = false;
    renderer.setAnimationLoop(null);
  }

  function onVisibility() {
    if (document.hidden) stop();
    else start();
  }

  // preventDefault lets the browser restore the context; three.js re-initialises its GL state
  // on "webglcontextrestored" by itself, so we only pause/resume the loop and notify the wrapper.
  function onLost(e) {
    e.preventDefault();
    stop();
    onContextLost?.();
  }

  function onRestored() {
    onContextRestored?.();
    start();
    renderOnce();
  }

  document.addEventListener("visibilitychange", onVisibility);
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onRestored);

  start();

  return {
    /** @param {number} nx 0..1 @param {number} ny 0..1 */
    setPointer(nx, ny) {
      if (reduced) return;
      target.set((0.5 - nx) * PARALLAX_X, -((0.5 - ny) * (height / width) * PARALLAX_Y), CAMERA_Z);
    },
    resize(w, h) {
      if (!w || !h) return;
      width = w;
      height = h;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const k = w / h >= 1 ? 1.5 : 0.75;
      logoMesh.scale.set(LOGO_W * k, LOGO_H * k, 1);
      renderOnce();
    },
    setReducedMotion(value) {
      reduced = value;
      if (reduced) {
        stop();
        target.set(0, 0, CAMERA_Z);
        camera.position.copy(target);
        camera.lookAt(ORIGIN);
        renderOnce();
      } else {
        start();
      }
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      grids.forEach((g) => g.material.dispose());
      gridGeometry.dispose();
      logoGeometry.dispose();
      logoMaterial.dispose();
      logoTexture.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
