import { clampRect, openRect } from "./geometry.js";

/**
 * panelReducer — pure state machine for desktop windows.
 *
 * State:
 *   panels:   { [id]: { x, y, w, h, minimized, order } }
 *   zStack:   string[]  // bottom → top
 *   focusId:  string | null
 *   menuOpen: boolean
 *   seq:      number    // monotonically increasing open counter (stable taskbar order)
 */
export const INITIAL_STATE = {
  panels: {},
  zStack: [],
  focusId: null,
  menuOpen: false,
  seq: 0,
};

export const PANEL_ACTIONS = {
  OPEN: "OPEN",
  CLOSE: "CLOSE",
  CLOSE_ALL: "CLOSE_ALL",
  FOCUS: "FOCUS",
  MINIMIZE: "MINIMIZE",
  MOVE: "MOVE",
  RESIZE: "RESIZE",
  CLAMP_ALL: "CLAMP_ALL",
  TOGGLE_MENU: "TOGGLE_MENU",
  CLOSE_MENU: "CLOSE_MENU",
};

const topVisible = (zStack, panels) => {
  for (let i = zStack.length - 1; i >= 0; i -= 1) {
    if (!panels[zStack[i]].minimized) return zStack[i];
  }
  return null;
};

const raise = (zStack, id) => [...zStack.filter((z) => z !== id), id];

function focus(state, id) {
  const panel = state.panels[id];
  const isTop = state.zStack[state.zStack.length - 1] === id;
  if (state.focusId === id && isTop && !panel.minimized) return state;
  return {
    ...state,
    panels: panel.minimized
      ? { ...state.panels, [id]: { ...panel, minimized: false } }
      : state.panels,
    zStack: isTop ? state.zStack : raise(state.zStack, id),
    focusId: id,
  };
}

export function panelReducer(state, action) {
  const { id } = action;
  const exists = id !== undefined && Boolean(state.panels[id]);

  switch (action.type) {
    case PANEL_ACTIONS.OPEN: {
      if (exists) return focus(state, id);
      const rect = openRect(action.defaultSize, state.zStack.length, action.viewport);
      return {
        ...state,
        panels: { ...state.panels, [id]: { ...rect, minimized: false, order: state.seq } },
        zStack: [...state.zStack, id],
        focusId: id,
        seq: state.seq + 1,
      };
    }

    case PANEL_ACTIONS.CLOSE: {
      if (!exists) return state;
      const panels = { ...state.panels };
      delete panels[id];
      const zStack = state.zStack.filter((z) => z !== id);
      return {
        ...state,
        panels,
        zStack,
        focusId: state.focusId === id ? topVisible(zStack, panels) : state.focusId,
      };
    }

    case PANEL_ACTIONS.CLOSE_ALL:
      return { ...state, panels: {}, zStack: [], focusId: null };

    case PANEL_ACTIONS.FOCUS:
      return exists ? focus(state, id) : state;

    case PANEL_ACTIONS.MINIMIZE: {
      if (!exists || state.panels[id].minimized) return state;
      const panels = { ...state.panels, [id]: { ...state.panels[id], minimized: true } };
      return {
        ...state,
        panels,
        focusId: state.focusId === id ? topVisible(state.zStack, panels) : state.focusId,
      };
    }

    case PANEL_ACTIONS.MOVE:
    case PANEL_ACTIONS.RESIZE: {
      if (!exists) return state;
      const prev = state.panels[id];
      const next = clampRect({ ...prev, ...action.rect }, action.viewport);
      if (next.x === prev.x && next.y === prev.y && next.w === prev.w && next.h === prev.h) {
        return state;
      }
      return { ...state, panels: { ...state.panels, [id]: { ...prev, ...next } } };
    }

    case PANEL_ACTIONS.CLAMP_ALL: {
      let changed = false;
      const panels = {};
      for (const [key, prev] of Object.entries(state.panels)) {
        const next = clampRect(prev, action.viewport);
        const same = next.x === prev.x && next.y === prev.y && next.w === prev.w && next.h === prev.h;
        panels[key] = same ? prev : { ...prev, ...next };
        changed ||= !same;
      }
      return changed ? { ...state, panels } : state;
    }

    case PANEL_ACTIONS.TOGGLE_MENU:
      return { ...state, menuOpen: !state.menuOpen };

    case PANEL_ACTIONS.CLOSE_MENU:
      return state.menuOpen ? { ...state, menuOpen: false } : state;

    default:
      return state;
  }
}
