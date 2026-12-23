import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowLeft, Loader2, Lock, Mail } from "lucide-react";
import { useAuth } from "../lib/auth";
import { LegalLinks } from "../components/LegalLinks";

export function LoginPage() {
  const navigate = useNavigate();
  const { signIn, user, loading: authLoading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && user) {
      navigate("/profile", { replace: true });
    }
  }, [authLoading, navigate, user]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Bitte geben Sie E-Mail-Adresse und Passwort ein.");
      return;
    }

    setLoading(true);

    try {
      await signIn(email.trim(), password);
      navigate("/profile", { replace: true });
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Die Anmeldung konnte nicht abgeschlossen werden."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Link
            to="/"
            className="flex items-center gap-1.5 text-sm text-copy transition-colors hover:text-navy"
          >
            <ArrowLeft className="h-4 w-4" />
            Zurück
          </Link>
          <img src="images/isevents_logo.svg" alt="ISEvents" width="120" />
        </div>
      </header>

      <main className="mx-auto flex max-w-6xl items-center justify-center px-4 py-16">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-md rounded-lg border border-line bg-white p-8 shadow-sm"
        >
          <h1
            className="mb-2 text-navy"
            style={{
              fontSize: "clamp(1.8rem, 4vw, 2.6rem)",
              fontWeight: 700,
            }}
          >
            Anbieter-Login
          </h1>
          <p className="mb-8 text-sm text-copy">
            Melden Sie sich an, um Kontaktdaten und Angebote zu verwalten.
          </p>

          <div className="space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-sm text-copy">E-Mail-Adresse</span>
              <div className="flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2.5 focus-within:border-brand-blue">
                <Mail className="h-4 w-4 text-copy" />
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="min-w-0 flex-1 bg-transparent text-sm outline-none"
                  autoComplete="email"
                />
              </div>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm text-copy">Passwort</span>
              <div className="flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2.5 focus-within:border-brand-blue">
                <Lock className="h-4 w-4 text-copy" />
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="min-w-0 flex-1 bg-transparent text-sm outline-none"
                  autoComplete="current-password"
                />
              </div>
            </label>
          </div>

          {error && <p className="mt-4 text-sm text-red-500">{error}</p>}
          <div className="mt-4"><LegalLinks newTab /></div>

          <button
            type="submit"
            disabled={loading || authLoading}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-md bg-brand-blue py-3 text-sm font-bold text-white transition-colors hover:bg-brand-dark disabled:opacity-70"
          >
            {(loading || authLoading) && <Loader2 className="h-4 w-4 animate-spin" />}
            Einloggen
          </button>
          <Link className="mt-5 block text-center font-bold text-brand-dark hover:underline" to="/anbieter">Anbieter werden</Link>
        </form>
      </main>
    </div>
  );
}
