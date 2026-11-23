import { useEffect, useRef, useState } from "react";
import useMediaQuery from "../../hooks/useMediaQuery.js";
import { FINE_POINTER_QUERY, REDUCED_MOTION_QUERY, SITE } from "../../config/site.js";
import { createScene, supportsWebGL } from "./createScene.js";
import FallbackBackdrop from "./FallbackBackdrop.jsx";

function readColors() {
  const css = getComputedStyle(document.documentElement);
  return {
    grid: css.getPropertyValue("--grid").trim() || "#6d1ad9",
    fill: css.getPropertyValue("--desk-bg").trim() || "#ececec",
  };
}

/**
 * ThreeBackdrop — React wrapper around the imperative three.js scene.
 * Lazy-loaded so `three` lands in its own chunk and never blocks the boot screen.
 * Falls back to a CSS grid when WebGL is unavailable or the context is lost.
 */
export default function ThreeBackdrop() {
  const containerRef = useRef(null);
  const sceneRef = useRef(null);
  const [unsupported] = useState(() => !supportsWebGL());
  // Temporary: the scene stays mounted and three.js recovers on "webglcontextrestored".
  const [contextLost, setContextLost] = useState(false);
  const reducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const finePointer = useMediaQuery(FINE_POINTER_QUERY);
  // Initial value only; later changes go through setReducedMotion (no scene rebuild).
  const initialReduced = useRef(reducedMotion);

  useEffect(() => {
    const container = containerRef.current;
    if (unsupported || !container) return undefined;

    // A creation error propagates to the ErrorBoundary in DesktopShell (→ CSS fallback).
    const scene = createScene(container, {
      colors: readColors(),
      logo: { text: SITE.shortName, tag: SITE.logoTag },
      reducedMotion: initialReduced.current,
      onContextLost: () => setContextLost(true),
      onContextRestored: () => setContextLost(false),
    });
    sceneRef.current = scene;

    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      scene.resize(Math.round(width), Math.round(height));
    });
    observer.observe(container);

    return () => {
      observer.disconnect();
      scene.dispose();
      sceneRef.current = null;
    };
  }, [unsupported]);

  useEffect(() => {
    sceneRef.current?.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  // Mouse parallax (window-level so it keeps working over windows and the taskbar).
  useEffect(() => {
    if (unsupported || !finePointer) return undefined;
    let frame = 0;
    let x = 0.5;
    let y = 0.5;
    function onMove(e) {
      x = e.clientX / window.innerWidth;
      y = e.clientY / window.innerHeight;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        sceneRef.current?.setPointer(x, y);
      });
    }
    function onLeave() {
      sceneRef.current?.setPointer(0.5, 0.5);
    }
    window.addEventListener("pointermove", onMove);
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(frame);
    };
  }, [unsupported, finePointer]);

  if (unsupported) return <FallbackBackdrop />;
  return (
    <>
      <div ref={containerRef} className="backdrop backdrop--three" />
      {contextLost && <FallbackBackdrop />}
    </>
  );
}
