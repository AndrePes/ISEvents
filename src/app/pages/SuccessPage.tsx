import { Link, useSearchParams, useNavigate } from "react-router";
import { useMemo } from "react";
import { format, parseISO } from "date-fns";
import { de } from "date-fns/locale";
import { CheckCircle2, ArrowLeft, Mail } from "lucide-react";

export function SuccessPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const legacyDateStr = searchParams.get("date") ?? "";
  const dateFrom = searchParams.get("dateFrom") ?? legacyDateStr;
  const dateTo = searchParams.get("dateTo") ?? dateFrom;
  const eventType = searchParams.get("eventType") ?? "";
  const count = searchParams.get("count") ?? "1";
  const dateRangeQuery = `dateFrom=${dateFrom}&dateTo=${dateTo}`;

  const formattedDateRange = useMemo(() => {
    if (!dateFrom || !dateTo) return "";
    try {
      const formattedFrom = format(parseISO(dateFrom), "dd. MMMM yyyy", {
        locale: de,
      });
      const formattedTo = format(parseISO(dateTo), "dd. MMMM yyyy", {
        locale: de,
      });

      return dateFrom === dateTo ? formattedFrom : `${formattedFrom} - ${formattedTo}`;
    } catch {
      return dateFrom === dateTo ? dateFrom : `${dateFrom} - ${dateTo}`;
    }
  }, [dateFrom, dateTo]);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-8 bg-surface px-5 py-10 text-center">
      <a href="/"><img src="/images/isevents_logo.svg" width="144" alt="ISEvents" /></a>
      <section className="w-full max-w-xl overflow-hidden rounded-lg border border-line bg-white">
        <div className="p-6 sm:p-10">
          <CheckCircle2 className="mx-auto mb-4 size-14 text-brand-blue" />
          <h1 className="mb-3 text-3xl font-extrabold sm:text-4xl">Anfrage gesendet!</h1>
          <p className="text-copy">Ihre Anfrage für {count} {count === "1" ? "Angebot" : "Angebote"} wurde aufgenommen. Die Anbieter können sich jetzt direkt bei Ihnen melden.</p>
          <div className="mt-6 flex items-start gap-3 text-left text-sm text-copy">
            <Mail className="shrink-0 text-brand-dark" />
            <p>Prüfen Sie Ihr E-Mail-Postfach. Die Anbieter antworten in der Regel innerhalb von 24 Stunden.</p>
          </div>
        </div>
        <div className="border-t-2 border-dashed border-navy/40 bg-brand-gold p-5 text-lg font-bold [overflow-wrap:anywhere]">
          {eventType && <p>{eventType}</p>}
          {formattedDateRange}
        </div>
      </section>
      <div className="flex flex-col-reverse items-center gap-5 sm:flex-row">
        <button onClick={() => navigate("/")} className="flex min-h-11 items-center gap-2 font-bold text-brand-dark">
          <ArrowLeft size={18} /> Zurück zur Startseite
        </button>
        <button className="action" onClick={() => navigate(
          `/catalog?${dateRangeQuery}&eventType=${encodeURIComponent(eventType)}`
        )}>Weitere Angebote ansehen</button>
      </div>
      <div className="flex flex-wrap justify-center gap-x-6 gap-y-3 text-brand-dark">
        <a href="mailto:info@isevents.de" className="underline">info@isevents.de</a>
        <Link to="/datenschutz" className="underline">Datenschutz</Link>
      </div>
    </main>
  );
}
