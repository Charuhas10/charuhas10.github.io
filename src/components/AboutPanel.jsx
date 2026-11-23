import { ABOUT } from "../config/content.js";
import "../styles/content.css";

export default function AboutPanel() {
  return (
    <article className="doc">
      <p className="doc__tag">About</p>
      <h2 className="doc__title">Hey there</h2>
      <div className="doc__prose stagger">
        {ABOUT.map((paragraph, i) => (
          <p key={paragraph} style={{ "--i": i }}>
            {paragraph}
          </p>
        ))}
      </div>
    </article>
  );
}
