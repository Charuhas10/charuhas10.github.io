import { useEffect, useId, useRef, useState } from "react";
import { usePanelActions } from "../shell/panelManager/usePanel.js";
import { complete, runCommand, WELCOME } from "../terminal/commands.js";
import ExternalLink from "./ExternalLink.jsx";
import "../styles/terminal.css";

const PROMPT = "guest@charuhas:~$";

function OutputLine({ line }) {
  if (typeof line === "string") return <div className="term__line">{line || " "}</div>;
  const isExternal = /^https?:/.test(line.href);
  return (
    <div className="term__line">
      {isExternal ? (
        <ExternalLink href={line.href} className="term__link">{line.text}</ExternalLink>
      ) : (
        <a href={line.href} className="term__link">{line.text}</a>
      )}
    </div>
  );
}

/** A small shell: type `help` for commands. Output comes from the pure engine in terminal/commands.js. */
export default function Terminal() {
  const { openPanel, closePanel } = usePanelActions();
  const [entries, setEntries] = useState([]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState([]);
  // Position while browsing history with ↑/↓ (history.length = "not browsing").
  const [cursor, setCursor] = useState(0);
  const nextId = useRef(0);
  const screenRef = useRef(null);
  const inputRef = useRef(null);
  const inputId = useId();

  // Keep the newest output in view.
  useEffect(() => {
    const el = screenRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [entries]);

  function submit() {
    const nextHistory = input.trim() ? [...history, input.trim()] : history;
    const { lines, action } = runCommand(input, { history: nextHistory });
    setHistory(nextHistory);
    setCursor(nextHistory.length);
    setInput("");

    if (action?.type === "clear") {
      setEntries([]);
      return;
    }
    setEntries((prev) => [...prev, { id: nextId.current++, input, lines }]);
    if (action?.type === "open") openPanel(action.id);
    if (action?.type === "close") closePanel("terminal");
  }

  function browse(step) {
    const next = Math.min(Math.max(cursor + step, 0), history.length);
    setCursor(next);
    setInput(history[next] ?? "");
  }

  function handleKeyDown(e) {
    switch (e.key) {
      case "Enter":
        e.preventDefault();
        submit();
        break;
      case "ArrowUp":
        e.preventDefault();
        browse(-1);
        break;
      case "ArrowDown":
        e.preventDefault();
        browse(1);
        break;
      case "Tab":
        e.preventDefault();
        setInput(complete(input));
        break;
      case "l":
        if (e.ctrlKey) {
          e.preventDefault();
          setEntries([]);
        }
        break;
      default:
    }
  }

  function focusInput() {
    // Don't steal focus while the visitor is selecting text to copy.
    if (!window.getSelection()?.toString()) inputRef.current?.focus();
  }

  return (
    <div className="term" onClick={focusInput}>
      <div ref={screenRef} className="term__screen" aria-live="polite">
        {WELCOME.map((line) => (
          <div key={line} className="term__line term__line--dim">
            {line}
          </div>
        ))}
        {entries.map((entry) => (
          <div key={entry.id} className="term__entry">
            <div className="term__line">
              <span className="term__prompt">{PROMPT}</span> {entry.input}
            </div>
            {entry.lines.map((line, i) => (
              <OutputLine key={i} line={line} />
            ))}
          </div>
        ))}
        <div className="term__input-row">
          <label htmlFor={inputId} className="term__prompt">
            {PROMPT}
          </label>
          <input
            ref={inputRef}
            id={inputId}
            className="term__input"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setCursor(history.length);
            }}
            onKeyDown={handleKeyDown}
            autoFocus
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            aria-label="Terminal command"
          />
        </div>
      </div>
    </div>
  );
}
