import { createContext } from "react";

/** Split contexts: action consumers never re-render on state changes. */
export const PanelStateContext = createContext(null);
export const PanelActionsContext = createContext(null);

/** DOM id of a window element (used for focus checks and aria wiring). */
export const windowDomId = (id) => `window-${id}`;
