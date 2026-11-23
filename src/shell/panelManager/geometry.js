import { TASKBAR_HEIGHT } from "../../config/site.js";

/** Window geometry rules — pure functions, shared by the reducer and live drag/resize. */
export const MIN_W = 280;
export const MIN_H = 200;
/** How much of a window must stay reachable inside the desktop when dragged. */
export const GRAB_MARGIN = 48;
export const TITLE_H = 28;
const OPEN_ORIGIN = { x: 132, y: 48 };
const CASCADE_STEP = 28;
const CASCADE_SLOTS = 8;

const clamp = (v, min, max) => Math.min(Math.max(v, min), Math.max(min, max));

/** Usable desktop area (viewport minus taskbar). */
export function getViewport() {
  return { w: window.innerWidth, h: window.innerHeight - TASKBAR_HEIGHT };
}

/** Clamp a size to the minimum and to the viewport. */
export function clampSize({ w, h }, vp) {
  return {
    w: Math.round(clamp(w, MIN_W, vp.w)),
    h: Math.round(clamp(h, MIN_H, vp.h)),
  };
}

/** Clamp a position so the title bar can always be grabbed again. */
export function clampPosition({ x, y, w }, vp) {
  return {
    x: Math.round(clamp(x, GRAB_MARGIN - w, vp.w - GRAB_MARGIN)),
    y: Math.round(clamp(y, 0, vp.h - TITLE_H)),
  };
}

export function clampRect(rect, vp) {
  const size = clampSize(rect, vp);
  return { ...size, ...clampPosition({ ...rect, ...size }, vp) };
}

/** Initial rect for a newly opened window: cascaded, fully inside the viewport when possible. */
export function openRect(defaultSize, openCount, vp) {
  const size = clampSize(defaultSize, vp);
  const offset = (openCount % CASCADE_SLOTS) * CASCADE_STEP;
  return {
    ...size,
    x: Math.round(clamp(OPEN_ORIGIN.x + offset, 0, vp.w - size.w)),
    y: Math.round(clamp(OPEN_ORIGIN.y + offset, 0, vp.h - size.h)),
  };
}
