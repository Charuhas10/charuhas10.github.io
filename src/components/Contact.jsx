import { SITE, SOCIALS } from "../config/site.js";
import ExternalLink from "./ExternalLink.jsx";
import "../styles/content.css";

export default function Contact() {
  return (
    <article className="doc doc--center">
      <p className="doc__tag">Contact</p>
      <h2 className="doc__title">Say hello</h2>
      <p className="doc__lead">Email is the quickest way to reach me.</p>

      <a href={`mailto:${SITE.email}`} className="btn btn--primary">
        {SITE.email}
      </a>

      <ul className="socials">
        {SOCIALS.map(({ label, href, Icon }) => (
          <li key={label}>
            <ExternalLink href={href} className="btn btn--icon" aria-label={label} title={label}>
              <Icon aria-hidden="true" />
            </ExternalLink>
          </li>
        ))}
      </ul>

      <p className="doc__fine">© {SITE.name}</p>
    </article>
  );
}
