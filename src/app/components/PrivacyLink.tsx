import { ArrowUpRight } from "lucide-react";

// Keep selections and unsaved form entries in the original tab.
export function PrivacyLink() {
  return (
    <a href="/datenschutz" target="_blank" rel="noopener noreferrer"
      className="inline-flex items-center gap-1 text-sm text-brand-dark underline underline-offset-4">
      Datenschutzerklärung
      <ArrowUpRight size={15} aria-hidden="true" />
      <span className="sr-only"> (öffnet in neuem Tab)</span>
    </a>
  );
}
