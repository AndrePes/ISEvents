import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ArrowRight, Headphones, Layers, Mail } from "lucide-react";
import { fetchSubscriptionPlans, type SubscriptionPlan } from "../lib/subscriptions";

const euros = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" });

function PlanBenefits({ plan }: { plan: SubscriptionPlan }) {
  return (
    <>
      <li className="flex items-center gap-2">
        <Mail aria-hidden className="size-4 shrink-0" />
        E-Mail-Benachrichtigungen
      </li>
      <li className="flex items-center gap-2">
        <Headphones aria-hidden className="size-4 shrink-0" />
        {plan.priority_support ? "Priorisierter Support" : "E-Mail-Support"}
      </li>
    </>
  );
}

function PlanCard({ plan }: { plan: SubscriptionPlan }) {
  const featured = plan.id === "plus";
  const limit = plan.max_offers;
  return (
    <article className={`rounded-2xl border p-6 shadow-sm lg:p-8 ${
      featured ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 bg-white text-slate-900"
    }`}>
      <h3 className="font-playfair text-2xl font-bold">{plan.name}</h3>
      <p className={`mt-1 text-sm ${featured ? "text-slate-300" : "text-slate-600"}`}>
        {plan.audience}
      </p>
      <div className="my-7 md:min-h-20">
        <p>
          <span className={`text-4xl font-semibold tracking-tight ${featured ? "text-amber-400" : ""}`}>
            {euros.format(plan.monthly_price)}
          </span>
          <span className="ml-2 text-sm">/ Monat</span>
        </p>
        {plan.yearly_price !== null && (
          <p className={`mt-2 text-sm ${featured ? "text-slate-300" : "text-slate-600"}`}>
            oder {euros.format(plan.yearly_price)} / Jahr
          </p>
        )}
      </div>
      <ul className={`space-y-3 border-t pt-6 text-sm ${featured ? "border-slate-700" : "border-slate-200"}`}>
        <li className="flex items-center gap-2 font-semibold">
          <Layers aria-hidden className="size-4 shrink-0" />
          {limit === null ? "Unbegrenzt viele Angebote" : `${limit} ${limit === 1 ? "Angebot" : "Angebote"}`} im Katalog
        </li>
        <PlanBenefits plan={plan} />
      </ul>
    </article>
  );
}

export function SubscriptionPlans({ onRegister }: { onRegister?: () => void }) {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (window.location.hash === "#abos") {
      document.getElementById("abos")?.scrollIntoView();
    }
  }, [plans]);

  useEffect(() => {
    if (failed) return;
    let active = true;
    fetchSubscriptionPlans()
      .then((data) => { if (active) setPlans(data); })
      .catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [failed]);

  return (
    <section id="abos" className="bg-slate-50 px-4 py-20">
      <div className="mx-auto max-w-5xl">
        <div className="mb-10 text-center">
          <span className="mb-3 inline-block text-sm font-medium text-amber-700">FÜR ANBIETER</span>
          <h2 className="font-playfair text-[clamp(1.8rem,4vw,2.8rem)] font-bold text-slate-900">
            Abos im Vergleich
          </h2>
        </div>
        {failed ? (
          <p role="alert" className="text-center text-slate-600">
            Die Tarife konnten nicht geladen werden.{" "}
            <button type="button" className="underline" onClick={() => setFailed(false)}>Erneut versuchen</button>
          </p>
        ) : plans.length === 0 ? (
          <p role="status" className="text-center text-slate-600">Tarife werden geladen …</p>
        ) : (
          <>
            <div className="grid gap-5 md:grid-cols-3">
              {plans.map((plan) => <PlanCard key={plan.id} plan={plan} />)}
            </div>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-6 text-sm">
              {onRegister ? (
                <button
                  type="button"
                  onClick={onRegister}
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-6 py-3 font-medium text-slate-950 hover:bg-amber-400"
                >
                  Anbieter werden <ArrowRight className="size-4" />
                </button>
              ) : (
                <Link to="/profile" onClick={() => window.scrollTo(0, 0)} className="inline-flex items-center gap-2 font-medium hover:underline">
                  Mein Abo <ArrowRight className="size-4" />
                </Link>
              )}
              <a href="mailto:info@isevents.de?subject=Abo-Anfrage" className="text-slate-700 underline underline-offset-4">
                Tarifwechsel anfragen
              </a>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

export function ProviderSubscription({ plan, visibleCount }: {
  plan: SubscriptionPlan | null;
  visibleCount: number;
}) {
  if (!plan) {
    return (
      <p role="alert" className="mb-6 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
        Ihr Abo konnte nicht geladen werden. Laden Sie die Seite neu, um weitere Angebote zu veröffentlichen.
      </p>
    );
  }

  const limit = plan.max_offers;
  return (
    <section className="mb-8 grid items-center gap-6 rounded-2xl bg-slate-900 p-6 text-white md:grid-cols-3">
      <div>
        <h2 className="font-playfair font-semibold">Mein Abo · <span className="text-amber-400">{plan.name}</span></h2>
        <p className="mt-1 text-sm text-slate-200">
          {euros.format(plan.monthly_price)} / Monat
          {plan.yearly_price !== null && <> oder {euros.format(plan.yearly_price)} / Jahr</>}
        </p>
      </div>
      <div className="text-sm">
        <p className="font-medium">
          {limit === null
            ? `${visibleCount} ${visibleCount === 1 ? "Angebot" : "Angebote"} im Katalog`
            : `${visibleCount} von ${limit} Katalogplätzen belegt`}
        </p>
        {limit === null ? (
          <p className="mt-1 text-slate-300">Unbegrenzt viele Angebote</p>
        ) : (
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-700" aria-hidden>
            <div className="h-full bg-amber-400" style={{ width: `${limit ? Math.min(100, visibleCount * 100 / limit) : 100}%` }} />
          </div>
        )}
      </div>
      <div className="text-sm md:justify-self-end">
        <ul className="mb-2 space-y-1 text-slate-200"><PlanBenefits plan={plan} /></ul>
        <Link to="/#abos" className="text-amber-400 hover:underline">Tarife vergleichen →</Link>
      </div>
    </section>
  );
}
