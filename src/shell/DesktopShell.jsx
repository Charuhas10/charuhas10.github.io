import { lazy, Suspense, useEffect } from "react";
import { SITE, TASKBAR_HEIGHT } from "../config/site.js";
import FallbackBackdrop from "./backdrop/FallbackBackdrop.jsx";
import DesktopIcons from "./DesktopIcons.jsx";
import ErrorBoundary from "./ErrorBoundary.jsx";
import PanelLayer from "./PanelLayer.jsx";
import Taskbar from "./Taskbar.jsx";
import { usePanelActions, usePanelState } from "./panelManager/usePanel.js";
import "../styles/desktop.css";

const ThreeBackdrop = lazy(() => import("./backdrop/ThreeBackdrop.jsx"));

const SHELL_STYLE = { "--taskbar-h": `${TASKBAR_HEIGHT}px` };
const renderFallbackBackdrop = () => <FallbackBackdrop />;

/**
 * DesktopShell — backdrop, desktop icons, windows and taskbar.
 * Mounted under the boot screen so the three.js chunk loads in parallel;
 * windows and keyboard handling only become active once `booted`.
 */
export default function DesktopShell({ booted }) {
  const { menuOpen, focusId } = usePanelState();
  const { closeMenu, closePanel } = usePanelActions();

  // Esc: close the start menu first, otherwise the focused window.
  useEffect(() => {
    if (!booted) return undefined;
    function onKeyDown(e) {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      if (menuOpen) closeMenu();
      else if (focusId) closePanel(focusId);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [booted, menuOpen, focusId, closeMenu, closePanel]);

  return (
    <div className="desktop" style={SHELL_STYLE} inert={booted ? undefined : ""}>
      <h1 className="sr-only">
        {SITE.name}, {SITE.role}
      </h1>
      <ErrorBoundary fallback={renderFallbackBackdrop}>
        <Suspense fallback={<FallbackBackdrop />}>
          <ThreeBackdrop />
        </Suspense>
      </ErrorBoundary>
      <main className="desktop__surface" aria-label="Desktop">
        <DesktopIcons />
        {booted && <PanelLayer />}
      </main>
      <Taskbar />
    </div>
  );
}
