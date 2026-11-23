import { PRESS } from "../config/content.js";
import ExternalLink from "./ExternalLink.jsx";
import "../styles/content.css";

export default function Press() {
  return (
    <article className="doc">
      <p className="doc__tag">Press</p>
      <h2 className="doc__title">In the news</h2>
      <p className="doc__lead">
        <mark className="highlight">Dream Room Inspirations</mark>, the home decor feature I worked
        on with Google Cloud, was written up in a few places.
      </p>

      <ul className="card-grid stagger">
        {PRESS.map((a, i) => (
          <li key={a.publication} style={{ "--i": i }}>
            <ExternalLink href={a.url} className="card card--link">
              <span className="doc__tag">{a.publication}</span>
              <span className="card__excerpt">{a.headline}</span>
              <span className="link">Read it →</span>
            </ExternalLink>
          </li>
        ))}
      </ul>
    </article>
  );
}
