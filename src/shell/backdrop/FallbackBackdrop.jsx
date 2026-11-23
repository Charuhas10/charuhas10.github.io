import { SITE } from "../../config/site.js";

/** CSS-only perspective grid + text logo. Used while three.js loads and when WebGL is unavailable. */
export default function FallbackBackdrop() {
  return (
    <div className="backdrop backdrop--fallback" aria-hidden="true">
      <div className="backdrop__plane backdrop__plane--ceiling" />
      <div className="backdrop__plane backdrop__plane--floor" />
      <div className="backdrop__logo">
        <span className="backdrop__logo-text">{SITE.shortName}</span>
        <span className="backdrop__logo-tag">{SITE.logoTag}</span>
      </div>
    </div>
  );
}
