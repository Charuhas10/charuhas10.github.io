import { MOBILE_QUERY } from "../config/site.js";
import useMediaQuery from "../hooks/useMediaQuery.js";
import { usePanelState } from "./panelManager/usePanel.js";
import PanelWindow from "./PanelWindow.jsx";

const byOpenOrder = (panels) => (a, b) => panels[a].order - panels[b].order;

/**
 * PanelLayer — renders every open window.
 * DOM order is the (stable) open order and stacking comes from z-index only: reordering DOM
 * nodes on focus would blur the focused element and can swallow the click that raised it.
 * Mobile shows only the topmost non-minimized window, full screen (via CSS).
 */
export default function PanelLayer() {
  const { panels, zStack, focusId } = usePanelState();
  const isMobile = useMediaQuery(MOBILE_QUERY);
  const topVisible = zStack.findLast((id) => !panels[id].minimized);
  const ids = [...zStack].sort(byOpenOrder(panels));

  return (
    <div className={`windows${isMobile ? " windows--mobile" : ""}`}>
      {ids.map((id) => (
        <PanelWindow
          key={id}
          id={id}
          panel={panels[id]}
          z={zStack.indexOf(id) + 1}
          focused={focusId === id}
          hidden={panels[id].minimized || (isMobile && id !== topVisible)}
          isMobile={isMobile}
        />
      ))}
    </div>
  );
}
