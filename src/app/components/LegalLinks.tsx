import { NavLink } from "react-router";
import { CookieNoticeButton } from "./CookieNotice";

export function LegalLinks({ newTab = false }: { newTab?: boolean }) {
  return (
    <nav aria-label="Rechtliches"
      className={`flex flex-wrap items-center gap-x-6 gap-y-2 ${newTab ? "text-sm text-brand-dark [&_a]:underline" : ""}`}>
      {[
        ["/datenschutz", newTab ? "Datenschutzerklärung" : "Datenschutz"],
        ["/impressum", "Impressum"],
        ["/agb", "AGB"],
      ].map(([path, label]) => (
        <NavLink key={path} to={path} target={newTab ? "_blank" : undefined}
          rel={newTab ? "noopener noreferrer" : undefined}
          className="underline-offset-4 hover:underline aria-[current=page]:underline">
          {label}
          {newTab && <span className="sr-only"> (öffnet in neuem Tab)</span>}
        </NavLink>
      ))}
      <CookieNoticeButton />
    </nav>
  );
}
