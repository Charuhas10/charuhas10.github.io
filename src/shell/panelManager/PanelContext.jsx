import { useEffect, useMemo, useReducer, useRef } from "react";
import { PANEL_IDS, PANELS_BY_ID } from "../../config/panelRegistry.js";
import { PanelActionsContext, PanelStateContext, windowDomId } from "./contexts.js";
import { getViewport } from "./geometry.js";
import { INITIAL_STATE, PANEL_ACTIONS, panelReducer } from "./panelReducer.js";
import { parseOpenIds, serializeSearch } from "./urlState.js";

const openAction = (id) => ({
  type: PANEL_ACTIONS.OPEN,
  id,
  defaultSize: PANELS_BY_ID[id].defaultSize,
  viewport: getViewport(),
});

/** Windows listed in the URL (`/?about&work`) are opened on first load. */
function initFromUrl() {
  return parseOpenIds(window.location.search, PANEL_IDS).reduce(
    (state, id) => panelReducer(state, openAction(id)),
    INITIAL_STATE
  );
}

/**
 * PanelProvider — owns window state, exposes memoised actions, and keeps the
 * query string in sync with the visible windows (replaceState: Back leaves the site).
 */
export function PanelProvider({ children }) {
  const [state, dispatch] = useReducer(panelReducer, undefined, initFromUrl);
  // Element that opened each window, so focus can return there when it closes.
  const openers = useRef(new Map());

  const actions = useMemo(() => {
    const restoreFocus = (ids) => {
      const active = document.activeElement;
      const opener = ids
        .filter((id) => document.getElementById(windowDomId(id))?.contains(active))
        .map((id) => openers.current.get(id))
        .find(Boolean);
      ids.forEach((id) => openers.current.delete(id));
      if (opener) requestAnimationFrame(() => opener.isConnected && opener.focus());
    };

    return {
      openPanel(id) {
        if (!PANELS_BY_ID[id]) return;
        const active = document.activeElement;
        if (active && active !== document.body && !openers.current.has(id)) {
          openers.current.set(id, active);
        }
        dispatch(openAction(id));
      },
      closePanel(id) {
        restoreFocus([id]);
        dispatch({ type: PANEL_ACTIONS.CLOSE, id });
      },
      closeAll() {
        restoreFocus([...openers.current.keys()]);
        dispatch({ type: PANEL_ACTIONS.CLOSE_ALL });
      },
      focusPanel: (id) => dispatch({ type: PANEL_ACTIONS.FOCUS, id }),
      minimizePanel: (id) => dispatch({ type: PANEL_ACTIONS.MINIMIZE, id }),
      movePanel: (id, x, y) =>
        dispatch({ type: PANEL_ACTIONS.MOVE, id, rect: { x, y }, viewport: getViewport() }),
      resizePanel: (id, w, h) =>
        dispatch({ type: PANEL_ACTIONS.RESIZE, id, rect: { w, h }, viewport: getViewport() }),
      clampAll: () => dispatch({ type: PANEL_ACTIONS.CLAMP_ALL, viewport: getViewport() }),
      toggleMenu: () => dispatch({ type: PANEL_ACTIONS.TOGGLE_MENU }),
      closeMenu: () => dispatch({ type: PANEL_ACTIONS.CLOSE_MENU }),
    };
  }, []);

  // Mirror visible windows (bottom → top) into the URL.
  const visibleKey = state.zStack.filter((id) => !state.panels[id].minimized).join("&");
  useEffect(() => {
    const ids = visibleKey ? visibleKey.split("&") : [];
    const { pathname, search, hash } = window.location;
    const nextSearch = serializeSearch(search, ids, PANEL_IDS);
    if (nextSearch !== search) {
      window.history.replaceState(window.history.state, "", `${pathname}${nextSearch}${hash}`);
    }
  }, [visibleKey]);

  // Keep windows reachable when the browser window shrinks.
  useEffect(() => {
    let frame = 0;
    function onResize() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(actions.clampAll);
    }
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(frame);
    };
  }, [actions]);

  return (
    <PanelActionsContext.Provider value={actions}>
      <PanelStateContext.Provider value={state}>{children}</PanelStateContext.Provider>
    </PanelActionsContext.Provider>
  );
}
