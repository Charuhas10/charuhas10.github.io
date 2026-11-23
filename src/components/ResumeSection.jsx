import { RESUME_HIGHLIGHTS } from "../config/content.js";
import { SITE } from "../config/site.js";
import { FloppyIcon } from "../icons/PixelIcons.jsx";
import ExternalLink from "./ExternalLink.jsx";
import "../styles/content.css";

export default function ResumeSection() {
  return (
    <article className="doc">
      <p className="doc__tag">Resume</p>
      <h2 className="doc__title">The short version</h2>
      <ul className="dash-list stagger">
        {RESUME_HIGHLIGHTS.map((h, i) => (
          <li key={h} style={{ "--i": i }}>{h}</li>
        ))}
      </ul>

      <p className="doc__lead">Want the full version?</p>
      <div className="actions">
        <a className="btn btn--primary" href={SITE.resume.href} download={SITE.resume.fileName}>
          <FloppyIcon size={16} />
          Download PDF
        </a>
        <ExternalLink className="btn" href={SITE.resume.href}>
          Open in a new tab ↗
        </ExternalLink>
      </div>
    </article>
  );
}
