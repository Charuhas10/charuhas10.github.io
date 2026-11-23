import { memo, Suspense, useEffect, useRef, useState } from "react";
import { getPanelComponent, PANELS_BY_ID, resetPanelComponent } from "../config/panelRegistry.js";
import usePointerDrag from "../hooks/usePointerDrag.js";
import { windowDomId } from "./panelManager/contexts.js";
import { clampPosition, clampSize, getViewport } from "./panelManager/geometry.js";
import { usePanelActions } from "./panelManager/usePanel.js";
import ErrorBoundary from "./ErrorBoundary.jsx";

const LOADING = <div className="window-message">Loading…</div>;

const loadError = (retry) => (
  <div className="window-message" role="alert">
    <p>Couldn&apos;t load this window.</p>
    <button type="button" className="btn" onClick={retry}>
      Retry
    </button>
  </div>
);

/**
 * PanelWindow — one draggable, resizable window.
 * Drag/resize update the DOM directly (no React render per pixel) and commit once on release.
 * Minimized windows stay mounted but `hidden`, so scroll position and content state survive.
 */
function PanelWindow({ id, panel, z, focused, hidden, isMobile }) {
  const { title, Icon } = PANELS_BY_ID[id];
  // Held in state: a failed lazy import is cached by React.lazy, so Retry swaps in a fresh one.
  const [Content, setContent] = useState(() => getPanelComponent(id));
  const { closePanel, minimizePanel, focusPanel, movePanel, resizePanel } = usePanelActions();
  const windowRef = useRef(null);
  const titleRef = useRef(null);
  const handleRef = useRef(null);
  const live = useRef(null);
  const focusedOnMount = useRef(focused);
  const titleId = `${windowDomId(id)}-title`;

  // Move focus into a newly opened window so Esc and screen readers target it,
  // unless its content already took focus (e.g. the terminal input).
  useEffect(() => {
    const el = windowRef.current;
    if (focusedOnMount.current && el && !el.contains(document.activeElement)) {
      el.focus({ preventScroll: true });
    }
  }, []);

  // Geometry at gesture start. Deltas are relative to pointer-down, so they must be applied to
  // this snapshot, not to `panel` (which can change mid-gesture, e.g. CLAMP_ALL on browser resize).
  const start = useRef(null);

  usePointerDrag(titleRef, {
    disabled: isMobile,
    ignoreInteractive: true,
    onStart: () => {
      start.current = { ...panel };
      live.current = { x: panel.x, y: panel.y };
    },
    onMove: (dx, dy) => {
      const s = start.current;
      const next = clampPosition({ x: s.x + dx, y: s.y + dy, w: s.w }, getViewport());
      live.current = next;
      windowRef.current.style.transform = `translate(${next.x - panel.x}px, ${next.y - panel.y}px)`;
    },
    onEnd: () => {
      const el = windowRef.current;
      const { x, y } = live.current;
      // Apply final position directly so there's no one-frame jump before React re-renders.
      el.style.transform = "";
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      movePanel(id, x, y);
    },
  });

  usePointerDrag(handleRef, {
    disabled: isMobile,
    onStart: () => {
      start.current = { ...panel };
      live.current = { w: panel.w, h: panel.h };
    },
    onMove: (dx, dy) => {
      const s = start.current;
      const vp = getViewport();
      // Never let the window grow past the viewport edge it's anchored to.
      const bounds = { w: vp.w - panel.x, h: vp.h - panel.y };
      const next = clampSize({ w: s.w + dx, h: s.h + dy }, bounds);
      live.current = next;
      windowRef.current.style.width = `${next.w}px`;
      windowRef.current.style.height = `${next.h}px`;
    },
    onEnd: () => resizePanel(id, live.current.w, live.current.h),
  });

  const style = isMobile
    ? { zIndex: z }
    : { left: panel.x, top: panel.y, width: panel.w, height: panel.h, zIndex: z };

  return (
    <section
      ref={windowRef}
      id={windowDomId(id)}
      className={`window${focused ? " window--focused" : ""}`}
      style={style}
      hidden={hidden}
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
      tabIndex={-1}
      onPointerDownCapture={() => focusPanel(id)}
      onFocusCapture={() => focusPanel(id)}
    >
      <header ref={titleRef} className="window__titlebar">
        <Icon size={16} className="window__icon" />
        <h2 id={titleId} className="window__title">
          {title}
        </h2>
        <div className="window__controls">
          <button
            type="button"
            className="window__btn"
            aria-label={`Minimize ${title}`}
            onClick={() => minimizePanel(id)}
          >
            <span aria-hidden="true">_</span>
          </button>
          <button
            type="button"
            className="window__btn"
            aria-label={`Close ${title}`}
            onClick={() => closePanel(id)}
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
      </header>

      <div className="window__body">
        <ErrorBoundary
          fallback={loadError}
          onRetry={() => {
            resetPanelComponent(id);
            setContent(() => getPanelComponent(id));
          }}
        >
          <Suspense fallback={LOADING}>
            <Content />
          </Suspense>
        </ErrorBoundary>
      </div>

      {!isMobile && <div ref={handleRef} className="window__resize" aria-hidden="true" />}
    </section>
  );
}

export default memo(PanelWindow);
