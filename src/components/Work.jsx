import { PROJECTS } from "../config/content.js";
import ExternalLink from "./ExternalLink.jsx";
import "../styles/content.css";

export default function Work() {
  return (
    <article className="doc">
      <p className="doc__tag">Projects</p>
      <h2 className="doc__title">Things I&apos;ve built</h2>
      <p className="doc__lead">A few side projects I&apos;m happy with.</p>

      <div className="card-grid stagger">
        {PROJECTS.map((p, i) => (
          <section key={p.title} className="card" style={{ "--i": i }}>
            <header className="card__head">
              <h3 className="card__title">{p.title}</h3>
              <div className="card__links">
                {p.github && <ExternalLink href={p.github} className="link">Code ↗</ExternalLink>}
                {p.live && <ExternalLink href={p.live} className="link">Live ↗</ExternalLink>}
              </div>
            </header>
            <p>{p.description}</p>
            <ul className="bullets">
              {p.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
            <ul className="chips" aria-label="Built with">
              {p.tech.map((t) => (
                <li key={t} className="chip">{t}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </article>
  );
}
