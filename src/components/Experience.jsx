import { EXPERIENCE } from "../config/content.js";
import { usePanelActions } from "../shell/panelManager/usePanel.js";
import "../styles/content.css";

export default function Experience() {
  const { openPanel } = usePanelActions();

  return (
    <article className="doc">
      <p className="doc__tag">Experience</p>
      <h2 className="doc__title">Where I&apos;ve worked</h2>

      <ol className="timeline stagger">
        {EXPERIENCE.map((exp, i) => (
          <li key={exp.company} className="timeline__item" style={{ "--i": i }}>
            <header className="timeline__head">
              <div>
                <h3 className="card__title">{exp.company}</h3>
                <p className="timeline__role">{exp.role}</p>
              </div>
              <div className="timeline__meta">
                <span>{exp.period}</span>
                <span>{exp.location}</span>
                {exp.inTheNews && (
                  <button type="button" className="badge" onClick={() => openPanel("press")}>
                    In the news ↗
                  </button>
                )}
              </div>
            </header>
            <ul className="bullets">
              {exp.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </article>
  );
}
