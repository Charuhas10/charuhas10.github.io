import { useCallback, useEffect, useRef, useState } from "react";
import useMediaQuery from "../hooks/useMediaQuery.js";
import { MonitorIcon } from "../icons/PixelIcons.jsx";
import { REDUCED_MOTION_QUERY, SITE } from "../config/site.js";
import { bootLines } from "./bootLines.js";
import "../styles/boot.css";

const TICK_MS = 100;
const LINE_EVERY_TICKS = 1;
const HOLD_TICKS = 7; // spinner time after the last line
const EXIT_MS = 300;
const REDUCED_TOTAL_MS = 400;
const SPINNER = ["/", "–", "\\", "|"];

/**
 * BootScreen — BIOS-style intro. Lines appear one per tick, then a short spinner,
 * then a fade. Any key / click / tap skips. Reduced motion: static text, ~400ms.
 *
 * @param {{ onDone: () => void }} props
 */
export default function BootScreen({ onDone }) {
  const reducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const [lines] = useState(bootLines);
  const [tick, setTick] = useState(0);
  const [exiting, setExiting] = useState(false);
  const finished = useRef(false);
  const onDoneRef = useRef(onDone);

  useEffect(() => {
    onDoneRef.current = onDone;
  });

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    setExiting(true);
  }, []);

  const totalTicks = lines.length * LINE_EVERY_TICKS + HOLD_TICKS;

  // Drive the sequence.
  useEffect(() => {
    if (exiting) return undefined;
    if (reducedMotion) {
      const id = setTimeout(finish, REDUCED_TOTAL_MS);
      return () => clearTimeout(id);
    }
    const id = setInterval(() => setTick((t) => t + 1), TICK_MS);
    return () => clearInterval(id);
  }, [exiting, reducedMotion, finish]);

  useEffect(() => {
    if (tick >= totalTicks) finish();
  }, [tick, totalTicks, finish]);

  // Skip on any input.
  useEffect(() => {
    if (exiting) return undefined;
    const events = ["keydown", "pointerdown"];
    events.forEach((type) => window.addEventListener(type, finish));
    return () => events.forEach((type) => window.removeEventListener(type, finish));
  }, [exiting, finish]);

  // Fade out, then hand over to the desktop.
  useEffect(() => {
    if (!exiting) return undefined;
    const id = setTimeout(() => onDoneRef.current(), reducedMotion ? 0 : EXIT_MS);
    return () => clearTimeout(id);
  }, [exiting, reducedMotion]);

  const visibleCount = reducedMotion ? lines.length : Math.min(lines.length, Math.floor(tick / LINE_EVERY_TICKS));
  const allShown = visibleCount === lines.length;
  const spinner = reducedMotion ? SPINNER[0] : SPINNER[tick % SPINNER.length];

  return (
    <div
      className={`boot${exiting ? " boot--exiting" : ""}`}
      style={{ "--boot-exit-ms": `${EXIT_MS}ms` }}
    >
      <p className="sr-only" role="status">
        Booting…
      </p>

      <div className="boot__badge" aria-hidden="true">
        <MonitorIcon className="boot__monitor" size={96} />
        <div className="boot__badge-title">PORTFOLIO OS</div>
        <div className="boot__badge-sub">{SITE.role}</div>
      </div>

      <pre className="boot__text" aria-hidden="true">
        {lines.slice(0, visibleCount).map((line, i) => (
          <span key={i} className="boot__line">
            {line || " "}
          </span>
        ))}
        {allShown && (
          <>
            <span className="boot__line"> </span>
            <span className="boot__line">Booting {spinner}</span>
          </>
        )}
      </pre>

      <p className="boot__hint" aria-hidden="true">
        Press any key to skip
      </p>
    </div>
  );
}
