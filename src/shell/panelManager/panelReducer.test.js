import { describe, expect, it } from "vitest";
import { INITIAL_STATE, PANEL_ACTIONS as A, panelReducer } from "./panelReducer.js";
import { GRAB_MARGIN, MIN_H, MIN_W, TITLE_H } from "./geometry.js";

const vp = { w: 1280, h: 760 };
const size = { w: 600, h: 400 };
const run = (actions, state = INITIAL_STATE) => actions.reduce(panelReducer, state);
const open = (id, extra = {}) => ({ type: A.OPEN, id, defaultSize: size, viewport: vp, ...extra });

describe("panelReducer", () => {
  it("opens a window on top with focus and cascades the next one", () => {
    const s = run([open("a"), open("b")]);
    expect(s.zStack).toEqual(["a", "b"]);
    expect(s.focusId).toBe("b");
    expect(s.panels.b.x - s.panels.a.x).toBeGreaterThan(0);
    expect(s.panels.a.order).toBeLessThan(s.panels.b.order);
  });

  it("re-opening focuses and restores instead of duplicating", () => {
    const s = run([open("a"), open("b"), { type: A.MINIMIZE, id: "a" }, open("a")]);
    expect(s.zStack).toEqual(["b", "a"]);
    expect(s.panels.a.minimized).toBe(false);
    expect(s.focusId).toBe("a");
    expect(Object.keys(s.panels)).toHaveLength(2);
  });

  it("clamps the opened size and position to a small viewport", () => {
    const small = { w: 320, h: 500 };
    const s = run([open("a", { viewport: small, defaultSize: { w: 900, h: 900 } })]);
    expect(s.panels.a).toMatchObject({ x: 0, y: 0, w: 320, h: 500 });
  });

  it("hands focus to the next visible window on close and minimize", () => {
    let s = run([open("a"), open("b"), open("c"), { type: A.MINIMIZE, id: "b" }]);
    s = panelReducer(s, { type: A.CLOSE, id: "c" });
    expect(s.focusId).toBe("a");
    s = panelReducer(s, { type: A.MINIMIZE, id: "a" });
    expect(s.focusId).toBeNull();
  });

  it("keeps focus unchanged when closing a background window", () => {
    const s = run([open("a"), open("b"), { type: A.CLOSE, id: "a" }]);
    expect(s.focusId).toBe("b");
  });

  it("returns the same state for no-ops", () => {
    const s = run([open("a")]);
    expect(panelReducer(s, { type: A.FOCUS, id: "a" })).toBe(s);
    expect(panelReducer(s, { type: A.CLOSE, id: "nope" })).toBe(s);
    expect(panelReducer(s, { type: A.FOCUS, id: "nope" })).toBe(s);
    expect(panelReducer(s, { type: A.CLOSE_MENU })).toBe(s);
    expect(panelReducer(s, { type: "UNKNOWN" })).toBe(s);
  });

  it("clamps moves so the title bar stays reachable", () => {
    const s = run([open("a"), { type: A.MOVE, id: "a", rect: { x: -5000, y: 5000 }, viewport: vp }]);
    expect(s.panels.a.x).toBe(GRAB_MARGIN - s.panels.a.w);
    expect(s.panels.a.y).toBe(vp.h - TITLE_H);
  });

  it("clamps resizes to the minimum and the viewport", () => {
    let s = run([open("a"), { type: A.RESIZE, id: "a", rect: { w: 10, h: 10 }, viewport: vp }]);
    expect(s.panels.a).toMatchObject({ w: MIN_W, h: MIN_H });
    s = panelReducer(s, { type: A.RESIZE, id: "a", rect: { w: 9999, h: 9999 }, viewport: vp });
    expect(s.panels.a).toMatchObject({ w: vp.w, h: vp.h });
  });

  it("CLAMP_ALL pulls windows back after the viewport shrinks", () => {
    const s = run([open("a"), { type: A.CLAMP_ALL, viewport: { w: 400, h: 300 } }]);
    expect(s.panels.a.w).toBe(400);
    expect(s.panels.a.h).toBe(300);
    expect(s.panels.a.x).toBeLessThanOrEqual(400 - GRAB_MARGIN);
  });

  it("CLOSE_ALL empties everything; menu toggles", () => {
    let s = run([open("a"), open("b"), { type: A.TOGGLE_MENU }]);
    expect(s.menuOpen).toBe(true);
    s = run([{ type: A.CLOSE_ALL }, { type: A.TOGGLE_MENU }], s);
    expect(s).toMatchObject({ panels: {}, zStack: [], focusId: null, menuOpen: false });
  });
});
