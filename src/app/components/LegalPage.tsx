import { useEffect, type ReactNode } from "react";
import { Link, useLocation } from "react-router";
import { ArrowLeft, ArrowUp } from "lucide-react";
import { LegalLinks } from "./LegalLinks";

interface LegalPageProps {
  title: string;
  intro: ReactNode;
  sections: { id: string; title: string; content: ReactNode }[];
  source: ReactNode;
  updated?: string;
  version?: string;
}

export function LegalPage({ title, intro, sections, source, version, updated = version?.slice(0, 10) }: LegalPageProps) {
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    // On a direct link the router can restore scrolling before this page has loaded.
    const target = document.getElementById(hash.slice(1));
    target?.scrollIntoView();
    target?.focus({ preventScroll: true });
  }, [hash]);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = title + " · ISEvents";
    return () => { document.title = previousTitle; };
  }, [title]);

  return (
    <>
      <header id="oben" tabIndex={-1} className="border-b border-line">
        <div className="page-width flex flex-wrap items-center justify-between gap-3 py-5">
          <Link to="/"><img src="/images/isevents_logo.svg" width="132" alt="ISEvents" /></Link>
          <Link to="/" className="inline-flex min-h-11 items-center gap-2 font-bold text-brand-dark hover:underline print:hidden">
            <ArrowLeft size={18} aria-hidden="true" /> Zur Startseite
          </Link>
        </div>
      </header>
      <main>
        <div className="bg-surface">
          <div className="page-width py-9 md:py-14">
            <p className="flex flex-wrap items-center gap-3 text-sm text-copy">
              <strong className="rounded bg-brand-gold px-2 py-1 text-navy">Entwurf</strong>
              {updated && <time dateTime={updated}>
                Stand {new Date(updated).toLocaleDateString("de-DE", { dateStyle: "long", timeZone: "UTC" })}
              </time>}
              {version && <span>Version {version}</span>}
            </p>
            <h1 className="my-4 text-[clamp(1.6rem,7.4vw,4rem)] leading-tight font-extrabold tracking-tight [overflow-wrap:anywhere]">
              {title}<span className="text-brand-gold" aria-hidden="true">.</span>
            </h1>
            <p className="max-w-2xl text-lg leading-relaxed text-copy">
              {intro}
            </p>
          </div>
        </div>
        <div className="page-width grid items-start gap-10 py-10 lg:grid-cols-[17rem_1fr] lg:gap-[7%] lg:py-16 print:block">
          <nav aria-label={`Inhalt – ${title}`} className="lg:sticky lg:top-6 lg:max-h-[90dvh] lg:overflow-auto print:hidden">
            <h2 className="mb-3 text-xl font-bold">Inhalt</h2>
            <ol className="grid gap-x-6 sm:grid-cols-2 lg:grid-cols-1">
              {sections.map(({ id, title }, index) => (
                <li key={id} className="border-t border-line">
                  <Link to={`#${id}`} className="flex gap-3 py-3 hover:text-brand-dark hover:underline focus-visible:-outline-offset-4">
                    <span aria-hidden="true" className="font-bold text-brand-blue">{String(index + 1).padStart(2, "0")}</span>
                    {title}
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
          <div className="max-w-[46rem] min-w-0 divide-y divide-line text-[1.0625rem] leading-relaxed text-copy [overflow-wrap:anywhere] [&_a]:text-brand-dark [&_a]:underline [&_a]:underline-offset-4 [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-navy [&_strong]:text-navy [&_ul]:list-disc [&_ul]:space-y-3 [&_ul]:pl-5">
            {sections.map(({ id, title, content }) => (
              <section key={id} id={id} aria-labelledby={`title-${id}`} tabIndex={-1}
                className="scroll-mt-8 space-y-4 py-9 first:pt-0 last:pb-0">
                <h2 id={`title-${id}`} className="break-after-avoid text-2xl leading-tight font-extrabold text-navy sm:text-3xl">{title}</h2>
                {content}
              </section>
            ))}
          </div>
        </div>
      </main>
      <footer className="bg-navy text-white print:hidden">
        <div className="page-width flex flex-wrap items-center justify-between gap-4 py-7">
          <LegalLinks />
          {source}
          <Link to="#oben" className="inline-flex items-center gap-2 hover:underline">
            Nach oben <ArrowUp size={18} aria-hidden="true" />
          </Link>
        </div>
      </footer>
    </>
  );
}
