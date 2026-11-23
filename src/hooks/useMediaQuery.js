import { useSyncExternalStore } from "react";

/**
 * useMediaQuery — subscribes to a CSS media query.
 * Built on useSyncExternalStore so there's no stale first render or extra effect.
 *
 * @param {string} query e.g. "(max-width: 768px)"
 * @returns {boolean}
 */
export default function useMediaQuery(query) {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false
  );
}
