import { useEffect, useLayoutEffect, useRef } from "react";

const INTERACTIVE = "button, a, input, select, textarea";
const DRAGGING_CLASS = "is-dragging";

/**
 * usePointerDrag — shared pointer-capture drag primitive (used for window move and resize).
 *
 * Callbacks receive the pointer delta from the drag start. `onMove` is throttled to one call
 * per animation frame. Callbacks are read through a ref, so the listener effect only depends on
 * the element and `disabled` (no stale closures, no suppressed hook deps).
 *
 * @param {React.RefObject<HTMLElement>} ref drag handle
 * @param {{
 *   onStart?: () => void,
 *   onMove?: (dx: number, dy: number) => void,
 *   onEnd?: (dx: number, dy: number) => void,
 *   disabled?: boolean,
 *   ignoreInteractive?: boolean,
 * }} options
 */
export default function usePointerDrag(ref, options) {
  const { disabled = false, ignoreInteractive = false } = options;
  const callbacks = useRef(options);

  useLayoutEffect(() => {
    callbacks.current = options;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el || disabled) return undefined;

    let active = false;
    let startX = 0;
    let startY = 0;
    let dx = 0;
    let dy = 0;
    let frame = 0;

    function stop() {
      if (!active) return;
      active = false;
      cancelAnimationFrame(frame);
      frame = 0;
      document.body.classList.remove(DRAGGING_CLASS);
      callbacks.current.onEnd?.(dx, dy);
    }

    function onPointerDown(e) {
      if (e.button !== 0) return;
      if (ignoreInteractive && e.target.closest(INTERACTIVE)) return;
      active = true;
      startX = e.clientX;
      startY = e.clientY;
      dx = 0;
      dy = 0;
      el.setPointerCapture(e.pointerId);
      document.body.classList.add(DRAGGING_CLASS);
      e.preventDefault();
      callbacks.current.onStart?.();
    }

    function onPointerMove(e) {
      if (!active) return;
      dx = e.clientX - startX;
      dy = e.clientY - startY;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (active) callbacks.current.onMove?.(dx, dy);
      });
    }

    el.addEventListener("pointerdown", onPointerDown);
    el.addEventListener("pointermove", onPointerMove);
    el.addEventListener("pointerup", stop);
    el.addEventListener("pointercancel", stop);
    el.addEventListener("lostpointercapture", stop);

    return () => {
      el.removeEventListener("pointerdown", onPointerDown);
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerup", stop);
      el.removeEventListener("pointercancel", stop);
      el.removeEventListener("lostpointercapture", stop);
      cancelAnimationFrame(frame);
      if (active) document.body.classList.remove(DRAGGING_CLASS);
    };
  }, [ref, disabled, ignoreInteractive]);
}
