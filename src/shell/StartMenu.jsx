import { useEffect, useRef } from "react";
import { PANELS } from "../config/panelRegistry.js";
import { SOCIALS } from "../config/site.js";
import { usePanelActions } from "./panelManager/usePanel.js";

/**
 * StartMenu — launcher derived from the window registry plus social links.
 * Keyboard: focus starts on the first item; arrows wrap, Home/End jump, Esc closes and
 * returns focus to MENU, Tab closes. Clicking outside closes.
 */
export default function StartMenu({ id, menuButtonRef }) {
  const { openPanel, closeAll, closeMenu } = usePanelActions();
  const menuRef = useRef(null);

  const items = () => [...menuRef.current.querySelectorAll('[role="menuitem"]')];

  useEffect(() => {
    items()[0]?.focus();
  }, []);

  useEffect(() => {
    function onPointerDown(e) {
      if (menuRef.current?.contains(e.target) || menuButtonRef.current?.contains(e.target)) return;
      closeMenu();
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [closeMenu, menuButtonRef]);

  function handleKeyDown(e) {
    const list = items();
    const index = list.indexOf(document.activeElement);
    const focusAt = (i) => list[(i + list.length) % list.length].focus();
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        focusAt(index + 1);
        break;
      case "ArrowUp":
        e.preventDefault();
        focusAt(index - 1);
        break;
      case "Home":
        e.preventDefault();
        focusAt(0);
        break;
      case "End":
        e.preventDefault();
        focusAt(list.length - 1);
        break;
      case "Escape":
        e.preventDefault();
        closeMenu();
        menuButtonRef.current?.focus();
        break;
      case "Tab":
        closeMenu();
        break;
      default:
    }
  }

  function launch(panelId) {
    closeMenu();
    menuButtonRef.current?.focus();
    openPanel(panelId);
  }

  return (
    <div ref={menuRef} id={id} className="start-menu" role="menu" aria-label="Start menu" onKeyDown={handleKeyDown}>
      <div className="start-menu__banner" aria-hidden="true">
        PORTFOLIO <b>OS</b>
      </div>
      <div className="start-menu__items">
        {PANELS.map(({ id: panelId, label, Icon }) => (
          <button
            key={panelId}
            type="button"
            role="menuitem"
            tabIndex={-1}
            className="start-menu__item"
            onClick={() => launch(panelId)}
          >
            <Icon size={20} />
            <span>{label}</span>
          </button>
        ))}
        <hr className="start-menu__sep" />
        {SOCIALS.map(({ label, href, Icon }) => (
          <a
            key={label}
            role="menuitem"
            tabIndex={-1}
            className="start-menu__item"
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={closeMenu}
          >
            <Icon size={18} aria-hidden="true" />
            <span>{label} ↗</span>
          </a>
        ))}
        <hr className="start-menu__sep" />
        <button
          type="button"
          role="menuitem"
          tabIndex={-1}
          className="start-menu__item"
          onClick={() => {
            closeMenu();
            menuButtonRef.current?.focus();
            closeAll();
          }}
        >
          <span className="start-menu__x" aria-hidden="true">×</span>
          <span>Close all windows</span>
        </button>
      </div>
    </div>
  );
}
