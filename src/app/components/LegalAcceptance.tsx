interface LegalAcceptanceProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled: boolean;
  form?: string;
}

export function LegalAcceptance({ checked, onChange, disabled, form }: LegalAcceptanceProps) {
  return (
    <label className="flex min-h-11 cursor-pointer items-start gap-3 text-sm leading-5 text-navy">
      <input
        type="checkbox"
        name="termsAccepted"
        form={form}
        required
        checked={checked}
        onChange={event => onChange(event.currentTarget.checked)}
        disabled={disabled}
        className="size-5 shrink-0 cursor-pointer accent-brand-blue"
      />
      <span className="min-w-0 [overflow-wrap:anywhere] [&_a]:text-brand-dark [&_a]:underline [&_a]:underline-offset-2">
        Ich stimme den{" "}
        <a href="/agb" target="_blank" rel="noopener noreferrer" title="AGB in neuem Tab öffnen">AGB</a>{" "}
        zu und habe die{" "}
        <a href="/datenschutz" target="_blank" rel="noopener noreferrer" title="Datenschutzerklärung in neuem Tab öffnen">
          Datenschutzerklärung
        </a>{" "}
        zur Kenntnis genommen. <span aria-hidden="true">*</span>
      </span>
    </label>
  );
}
