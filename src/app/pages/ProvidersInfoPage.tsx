import { useState } from "react";
import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { ProviderRegistrationModal } from "../components/ProviderRegistrationModal";
import { SubscriptionPlans } from "../components/SubscriptionPlans";
import { useAuth } from "../lib/auth";

export function ProvidersInfoPage() {
  const { user } = useAuth();
  const [registering, setRegistering] = useState(false);
  const register = () => setRegistering(true);

  return (
    <>
      <header className="page-width flex items-center justify-between py-5">
        <Link to="/"><img src="/images/isevents_logo.svg" width="132" alt="ISEvents" /></Link>
        <Link to={user ? "/profile" : "/login"} className="font-bold text-brand-dark hover:underline">
          {user ? "Mein Profil" : "Anmelden"}
        </Link>
      </header>
      <main>
        <div className="bg-navy text-white">
          <div className="page-width py-12 sm:py-20">
            <h1 className="max-w-3xl text-4xl font-extrabold leading-tight sm:text-6xl">Ihr Angebot für die Region<span className="text-brand-gold">.</span></h1>
            <p className="mt-4 max-w-xl text-lg">Präsentieren Sie Ihre Ausstattung und Dienstleistungen für Feiern in Gifhorn, Isenbüttel und Umgebung. Verwalten Sie Ihre Angebote und beantworten Sie Anfragen direkt im Profil.</p>
            <div className="mt-7 flex flex-wrap items-center gap-6">
              {user ? <Link to="/profile" className="action">Zum Profil</Link> : (
                <button className="action bg-brand-gold text-navy hover:bg-white" onClick={register}>
                  Anbieter werden <ArrowRight size={20} />
                </button>
              )}
              <a href="#abos" className="underline underline-offset-4">Abos vergleichen</a>
            </div>
          </div>
        </div>
        <SubscriptionPlans onRegister={user ? undefined : register} />
      </main>
      <footer className="border-t border-line">
        <div className="page-width py-5">
          <Link className="text-sm text-brand-dark underline underline-offset-4" to="/datenschutz">Datenschutz</Link>
        </div>
      </footer>
      {registering && <ProviderRegistrationModal onClose={() => setRegistering(false)} />}
    </>
  );
}
