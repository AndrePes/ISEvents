import type { ReactNode } from "react";

export function OperatorAddress({ children }: { children?: ReactNode }) {
  return (
    <address className="border-l-4 border-brand-gold bg-surface px-5 py-4 not-italic">
      <strong>[Vollständiger Name oder Firma mit Rechtsform]</strong><br />
      [Straße und Hausnummer]<br />
      [Postleitzahl, Ort und Land]<br />
      <a href="mailto:info@isevents.de">info@isevents.de</a>
      {children}
    </address>
  );
}
