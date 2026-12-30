import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Cookie } from "lucide-react";
import { useLocation } from "react-router";

const storageKey = "isevents.cookie-notice";
const noticeVersion = "1";
const OpenNotice = createContext<((button: HTMLButtonElement) => void) | null>(null);

function wasDismissed() {
  try {
    return localStorage.getItem(storageKey) === noticeVersion;
  } catch {
    return false;
  }
}

export function CookieNoticeButton() {
  const open = useContext(OpenNotice);
  return (
    <button type="button" className="font-normal underline-offset-4 hover:underline"
      onClick={event => open?.(event.currentTarget)}>
      Cookies
    </button>
  );
}

export function CookieNoticeProvider({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const [dismissed, setDismissed] = useState(wasDismissed);
  const [openedBy, setOpenedBy] = useState<HTMLButtonElement | null>(null);
  const notice = useRef<HTMLElement>(null);
  const legalPage = ["/datenschutz", "/impressum", "/agb"].includes(pathname);
  const visible = openedBy !== null || (!dismissed && !legalPage);

  useEffect(() => {
    function syncNotice(event: StorageEvent) {
      if (event.key === storageKey || event.key === null) setDismissed(wasDismissed());
    }
    window.addEventListener("storage", syncNotice);
    return () => window.removeEventListener("storage", syncNotice);
  }, []);

  function open(button: HTMLButtonElement) {
    setOpenedBy(button);
    requestAnimationFrame(() => notice.current?.focus({ preventScroll: true }));
  }

  function dismiss() {
    try {
      localStorage.setItem(storageKey, noticeVersion);
    } catch {
      // The in-memory state still works when browser storage is blocked.
    }
    setDismissed(true);
    setOpenedBy(null);
    openedBy?.focus({ preventScroll: true });
  }

  return (
    <OpenNotice.Provider value={open}>
      {children}
      {visible && (
        <aside ref={notice} aria-labelledby="cookie-title" tabIndex={-1}
          onKeyDown={event => { if (event.key === "Escape") dismiss(); }}
          className="cookie-notice mx-auto max-w-5xl rounded-xl border border-line bg-white p-4 text-navy shadow-[0_6px_36px_rgba(0,0,64,0.16)] sm:px-6 sm:py-5 print:hidden">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
            <div className="hidden size-12 shrink-0 place-items-center rounded-full bg-brand-gold sm:grid">
              <Cookie aria-hidden="true" size={26} />
            </div>
            <div className="min-w-0 flex-1">
              <h2 id="cookie-title" className="flex items-center gap-2 text-lg font-extrabold leading-tight sm:text-xl">
                <Cookie aria-hidden="true" size={22} className="shrink-0 text-brand-dark sm:hidden" />
                Cookies und Browserspeicher
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-copy sm:text-base">
                Ihr Browser merkt sich Ihre Anmeldung, die Scrollposition und ob Sie diesen Hinweis
                geschlossen haben. Wir verwenden keine Werbe- oder Analyse-Cookies.{" "}
                <a href="/datenschutz#besuch" target="_blank" rel="noopener noreferrer"
                  className="text-brand-dark underline underline-offset-4">
                  Datenschutzerklärung<span className="sr-only"> (öffnet in neuem Tab)</span>
                </a>
              </p>
            </div>
            <button type="button" onClick={dismiss} className="action shrink-0">
              Verstanden
            </button>
          </div>
        </aside>
      )}
    </OpenNotice.Provider>
  );
}
