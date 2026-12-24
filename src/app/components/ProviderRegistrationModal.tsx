import { Dialog, DialogContent, DialogDescription, DialogTitle } from "./ui/dialog";
import { FormEvent, useState } from "react";
import { CheckCircle2, Loader2, Mail, Phone, User } from "lucide-react";
import { useAuth } from "../lib/auth";
import { LegalAcceptance } from "./LegalAcceptance";

interface ProviderRegistrationModalProps {
  onClose: () => void;
}

const INITIAL_FORM = {
  name: "",
  email: "",
  password: "",
  phone: "",
  street: "",
  city: "",
  cityCode: "",
};

export function ProviderRegistrationModal({ onClose }: ProviderRegistrationModalProps) {
  const { signUpProvider } = useAuth();
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);

  const handleChange = (field: keyof typeof INITIAL_FORM, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setError("");
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!termsAccepted || loading) return;

    if (!form.name.trim() || !form.email.trim() || !form.password || !form.phone.trim()) {
      setError("Bitte füllen Sie Name, E-Mail, Passwort und Telefonnummer aus.");
      return;
    }

    if (form.password.length < 8) {
      setError("Das Passwort muss mindestens 8 Zeichen lang sein.");
      return;
    }

    setLoading(true);

    try {
      const result = await signUpProvider(form.email.trim(), form.password, {
        name: form.name.trim(),
        phone: form.phone.trim(),
        street: form.street.trim(),
        city: form.city.trim(),
        cityCode: form.cityCode.trim(),
      }, termsAccepted);

      setSuccessMessage(
        result.needsEmailConfirmation
          ? "Registrierung erfolgreich. Bitte bestätigen Sie Ihre E-Mail-Adresse."
          : "Registrierung erfolgreich. Sie sind jetzt angemeldet."
      );
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Die Registrierung konnte nicht abgeschlossen werden."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open onOpenChange={open => { if (!open) onClose(); }}>
      <DialogContent className="flex max-h-[94dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-xl">
        <div className="border-b border-line p-4 pr-12 sm:p-6">
          <DialogTitle className="text-2xl">Anbieter werden</DialogTitle>
          <DialogDescription className="mt-2 text-copy">
            Erstellen Sie Ihren Zugang und verwalten Sie Ihre Angebote.
          </DialogDescription>
        </div>
        {successMessage ? (
          <div className="flex flex-col items-center overflow-y-auto px-6 py-8 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100">
              <CheckCircle2 className="h-7 w-7 text-emerald-600" />
            </div>
            <p className="max-w-sm text-sm text-slate-600">{successMessage}</p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 rounded-md bg-brand-blue px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-dark"
            >
              Schließen
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 overflow-y-auto p-4 sm:p-6">
            <div className="grid gap-4 md:grid-cols-2">
              <label className="md:col-span-2">
                <span className="mb-1.5 block text-sm text-copy">Name des Anbieters</span>
                <div className="flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2.5 focus-within:border-brand-blue">
                  <User className="h-4 w-4 text-copy" />
                  <input
                    value={form.name}
                    onChange={(event) => handleChange("name", event.target.value)}
                    className="min-w-0 flex-1 bg-transparent text-sm outline-none"
                    placeholder="ISEvents Catering"
                  />
                </div>
              </label>
              <label>
                <span className="mb-1.5 block text-sm text-copy">E-Mail</span>
                <div className="flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2.5 focus-within:border-brand-blue">
                  <Mail className="h-4 w-4 text-copy" />
                  <input
                    type="email"
                    value={form.email}
                    onChange={(event) => handleChange("email", event.target.value)}
                    className="min-w-0 flex-1 bg-transparent text-sm outline-none"
                    placeholder="kontakt@anbieter.de"
                  />
                </div>
              </label>
              <label>
                <span className="mb-1.5 block text-sm text-copy">Passwort</span>
                <input
                  type="password"
                  value={form.password}
                  onChange={(event) => handleChange("password", event.target.value)}
                  className="w-full rounded-md border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-brand-blue"
                  placeholder="Mindestens 8 Zeichen"
                />
              </label>
              <label>
                <span className="mb-1.5 block text-sm text-copy">Telefon</span>
                <div className="flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2.5 focus-within:border-brand-blue">
                  <Phone className="h-4 w-4 text-copy" />
                  <input
                    value={form.phone}
                    onChange={(event) => handleChange("phone", event.target.value)}
                    className="min-w-0 flex-1 bg-transparent text-sm outline-none"
                    placeholder="+49 ..."
                  />
                </div>
              </label>
              <label>
                <span className="mb-1.5 block text-sm text-copy">Straße</span>
                <input
                  value={form.street}
                  onChange={(event) => handleChange("street", event.target.value)}
                  className="w-full rounded-md border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-brand-blue"
                />
              </label>
              <label>
                <span className="mb-1.5 block text-sm text-copy">PLZ</span>
                <input
                  value={form.cityCode}
                  onChange={(event) => handleChange("cityCode", event.target.value)}
                  className="w-full rounded-md border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-brand-blue"
                />
              </label>
              <label>
                <span className="mb-1.5 block text-sm text-copy">Ort</span>
                <input
                  value={form.city}
                  onChange={(event) => handleChange("city", event.target.value)}
                  className="w-full rounded-md border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-brand-blue"
                />
              </label>
            </div>

            {error && <p className="text-sm text-red-500">{error}</p>}
            <p className="text-sm text-copy">
              Für Ihr Konto benötigen wir Name, E-Mail, Passwort und Telefon. Bei sichtbaren Angeboten
              sind Ihr Anbietername und Ihr Ort öffentlich.
            </p>
            <LegalAcceptance checked={termsAccepted} onChange={setTermsAccepted} disabled={loading} />

            <button
              type="submit"
              disabled={loading || !termsAccepted}
              className="flex w-full items-center justify-center gap-2 rounded-md bg-brand-blue py-3 text-sm font-bold text-white transition-colors hover:bg-brand-dark disabled:opacity-70"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Registrieren
            </button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
