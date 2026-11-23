import { useContext } from "react";
import { PanelActionsContext, PanelStateContext } from "./contexts.js";

/** Full window state. Re-renders on every window change. */
export function usePanelState() {
  const ctx = useContext(PanelStateContext);
  if (ctx === null) throw new Error("usePanelState must be used inside <PanelProvider>");
  return ctx;
}

/** Stable (memoised once) action creators. Never causes re-renders on its own. */
export function usePanelActions() {
  const ctx = useContext(PanelActionsContext);
  if (ctx === null) throw new Error("usePanelActions must be used inside <PanelProvider>");
  return ctx;
}
