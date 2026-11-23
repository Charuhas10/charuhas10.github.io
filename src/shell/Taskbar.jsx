import { useRef } from "react";
import { PANELS_BY_ID } from "../config/panelRegistry.js";
import { SITE } from "../config/site.js";
import { FloppyIcon, MonitorIcon } from "../icons/PixelIcons.jsx";
import Clock from "./Clock.jsx";
import StartMenu from "./StartMenu.jsx";
import { usePanelActions, usePanelState } from "./panelManager/usePanel.js";
import "../styles/taskbar.css";

const MENU_ID = "start-menu";

/** Taskbar: MENU, open windows, resume download and clock. */
export default function Taskbar() {
  const { panels, focusId, menuOpen } = usePanelState();
  const { toggleMenu, focusPanel, minimizePanel } = usePanelActions();
  const menuButtonRef = useRef(null);
  const openIds = Object.keys(panels).sort((a, b) => panels[a].order - panels[b].order);

  function handleTask(id) {
    // Windows behaviour: clicking the active window minimizes it, otherwise bring it forward.
    if (focusId === id && !panels[id].minimized) minimizePanel(id);
    else focusPanel(id);
  }

  return (
    <nav className="taskbar" aria-label="Taskbar">
      <button
        ref={menuButtonRef}
        type="button"
        className={`taskbar__btn taskbar__menu${menuOpen ? " is-active" : ""}`}
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        aria-controls={MENU_ID}
        onClick={toggleMenu}
      >
        <MonitorIcon size={16} />
        <span>Menu</span>
      </button>

      {openIds.length > 0 && (
        <ul className="taskbar__tasks" aria-label="Open windows">
          {openIds.map((id) => {
            const { title, Icon } = PANELS_BY_ID[id];
            const active = focusId === id && !panels[id].minimized;
            return (
              <li key={id}>
                <button
                  type="button"
                  className={`taskbar__btn taskbar__task${active ? " is-active" : ""}`}
                  aria-pressed={active}
                  onClick={() => handleTask(id)}
                >
                  <Icon size={16} />
                  <span>{title}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <a
        className="taskbar__btn taskbar__icon-link"
        href={SITE.resume.href}
        download={SITE.resume.fileName}
        aria-label="Download resume (PDF)"
        title="Download resume"
      >
        <FloppyIcon size={16} />
      </a>
      <Clock />

      {menuOpen && <StartMenu id={MENU_ID} menuButtonRef={menuButtonRef} />}
    </nav>
  );
}
