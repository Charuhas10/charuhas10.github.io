import { useRef, useState } from "react";
import { PANELS } from "../config/panelRegistry.js";
import { usePanelActions, usePanelState } from "./panelManager/usePanel.js";

const NAV_KEYS = {
  ArrowDown: 1,
  ArrowRight: 1,
  ArrowUp: -1,
  ArrowLeft: -1,
};

/**
 * DesktopIcons: a column of icons (wraps into more columns on short screens).
 * A single click, tap, Enter or Space opens the window.
 * Keyboard: roving tabindex; arrows / Home / End move between icons.
 */
export default function DesktopIcons() {
  const { panels } = usePanelState();
  const { openPanel } = usePanelActions();
  const [focusIndex, setFocusIndex] = useState(0);
  const buttons = useRef([]);

  function moveFocus(index) {
    const next = (index + PANELS.length) % PANELS.length;
    setFocusIndex(next);
    buttons.current[next]?.focus();
  }

  function handleKeyDown(e, index) {
    if (e.key in NAV_KEYS) {
      e.preventDefault();
      moveFocus(index + NAV_KEYS[e.key]);
    } else if (e.key === "Home") {
      e.preventDefault();
      moveFocus(0);
    } else if (e.key === "End") {
      e.preventDefault();
      moveFocus(PANELS.length - 1);
    }
  }

  return (
    <menu className="desk-icons" aria-label="Desktop icons">
      {PANELS.map(({ id, label, Icon }, index) => {
        const isOpen = Boolean(panels[id]);
        return (
          <li key={id}>
            <button
              ref={(el) => {
                buttons.current[index] = el;
              }}
              type="button"
              className="desk-icon"
              tabIndex={index === focusIndex ? 0 : -1}
              aria-label={`Open ${label}${isOpen ? " (already open)" : ""}`}
              onClick={() => openPanel(id)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              onFocus={() => setFocusIndex(index)}
            >
              <span className="desk-icon__glyph">
                <Icon size={48} />
              </span>
              <span className="desk-icon__label">{label}</span>
              {isOpen && <span className="desk-icon__dot" aria-hidden="true" />}
            </button>
          </li>
        );
      })}
    </menu>
  );
}
