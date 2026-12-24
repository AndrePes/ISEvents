import { useState, useEffect, useMemo } from "react";
import { useSearchParams, useNavigate } from "react-router";
import {
  ArrowLeft,
  CalendarDays,
  SearchX,
  ShoppingBag,
  SlidersHorizontal,
  ArrowRight,
} from "lucide-react";
import { format, parseISO } from "date-fns";
import { de } from "date-fns/locale";
import { EventItem } from "../types";
import { ItemCard } from "../components/ItemCard";
import { RequestModal } from "../components/RequestModal";
import { LegalLinks } from "../components/LegalLinks";
import { fetchCatalogItems } from "../lib/catalogRepository";

type FilterTab = "Alle" | "Ausstattung" | "Dienstleistung";

export function CatalogPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const legacyDateStr = searchParams.get("date") ?? "";
  const dateFrom = searchParams.get("dateFrom") ?? legacyDateStr;
  const dateTo = searchParams.get("dateTo") ?? dateFrom;
  const eventType = searchParams.get("eventType") ?? "";
  const offerId = searchParams.get("offer");
  const dateRangeQuery = `dateFrom=${dateFrom}&dateTo=${dateTo}`;

  const [loading, setLoading] = useState(true);
  const [availableItems, setAvailableItems] = useState<EventItem[]>([]);
  const [retry, setRetry] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");
  const [selectedItems, setSelectedItems] = useState<EventItem[]>([]);
  const [activeTab, setActiveTab] = useState<FilterTab>("Alle");
  const [showModal, setShowModal] = useState(false);
  const [sortBy, setSortBy] = useState<"rating" | "price">("rating");

  useEffect(() => {
    if (!dateFrom || !dateTo) {
      navigate("/");
      return;
    }

    let ignore = false;

    async function loadCatalogItems() {
      setLoading(true);
      setErrorMessage("");

      try {
        const items = await fetchCatalogItems({ dateFrom, dateTo });

        if (ignore) return;

        setAvailableItems(items);
        setSelectedItems((currentSelectedItems) =>
          currentSelectedItems.filter((selectedItem) =>
            items.some((availableItem) => availableItem.id === selectedItem.id)
          )
        );
      } catch (error) {
        if (ignore) return;

        const message =
          error instanceof Error
            ? error.message
            : "Die Angebote konnten nicht geladen werden.";

        setAvailableItems([]);
        setErrorMessage(message);
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadCatalogItems();

    return () => {
      ignore = true;
    };
  }, [dateFrom, dateTo, navigate, retry]);

  const formattedDateRange = useMemo(() => {
    if (!dateFrom || !dateTo) return "";
    try {
      const start = parseISO(dateFrom);
      if (dateFrom === dateTo) return format(start, "dd. MMMM yyyy", { locale: de });
      return format(start, "dd.MM.yyyy") + " – " + format(parseISO(dateTo), "dd.MM.yyyy");
    } catch {
      return dateFrom === dateTo ? dateFrom : `${dateFrom} - ${dateTo}`;
    }
  }, [dateFrom, dateTo]);

  const filteredItems = useMemo(() => {
    let items =
      activeTab === "Alle"
        ? availableItems
        : availableItems.filter((i) => i.category === activeTab);

    if (sortBy === "rating") {
      items = [...items].sort((a, b) => b.rating - a.rating);
    } else {
      items = [...items].sort((a, b) => a.pricePerEvent - b.pricePerEvent);
    }
    return items;
  }, [availableItems, activeTab, sortBy]);

  const requested = availableItems.find(item => item.id === offerId);

  const handleToggle = (item: EventItem) => {
    setSelectedItems((prev) =>
      prev.find((i) => i.id === item.id)
        ? prev.filter((i) => i.id !== item.id)
        : [...prev, item]
    );
  };

  const isSelected = (item: EventItem) =>
    selectedItems.some((i) => i.id === item.id);

  const tabs: FilterTab[] = ["Alle", "Ausstattung", "Dienstleistung"];
  const tabCounts = {
    Alle: availableItems.length,
    Ausstattung: availableItems.filter((i) => i.category === "Ausstattung").length,
    Dienstleistung: availableItems.filter((i) => i.category === "Dienstleistung").length,
  };

  return (
    <div className="min-h-screen bg-surface">
      <header className="border-b border-line bg-white">
        <div className="page-width flex flex-wrap items-center justify-between gap-3 py-5">
          <button className="flex min-h-11 items-center gap-2 text-brand-dark" onClick={() => navigate("/")}>
            <ArrowLeft size={18} /> Zurück
          </button>
          <img src="/images/isevents_logo.svg" alt="ISEvents" width="128" />
        </div>
      </header>
      <main className="page-width pt-8 pb-40">
        <div className="mb-7">
          <div className="mb-3 flex flex-wrap items-center gap-2 font-bold text-brand-dark">
            <span className="inline-flex items-center gap-2"><CalendarDays size={18} /> {formattedDateRange}</span>
            {eventType && <span className="border-l border-line pl-2">{eventType}</span>}
          </div>
          <h1 className="text-3xl font-extrabold md:text-5xl">Verfügbare Angebote</h1>
          {offerId && !loading && !errorMessage && (
            <p role="status" className="mt-4 rounded-md bg-tint p-4">
              {requested ? <>{requested.name} ist für Ihren Zeitraum verfügbar. <button className="text-brand-dark underline" onClick={() => {
                setActiveTab("Alle");
                requestAnimationFrame(() => document.getElementById("requested-offer")?.scrollIntoView({ block: "center" }));
              }}>Angebot ansehen</button></> : "Das gewählte Angebot ist für diesen Zeitraum nicht verfügbar."}
            </p>
          )}
        </div>

        {loading ? (
          /* Loading State */
          <div className="flex flex-col items-center justify-center py-32 gap-4">
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 rounded-full border-4 border-tint" />
              <div className="absolute inset-0 rounded-full border-4 border-brand-blue border-t-transparent animate-spin" />
            </div>
            <div className="text-center">
              <p className="text-slate-700 font-medium">Verfügbarkeit wird geprüft...</p>

            </div>
          </div>
        ) : errorMessage ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mb-4">
              <SearchX className="w-7 h-7 text-red-400" />
            </div>
            <h3
              className="text-navy mb-2"
            >
              Angebote konnten nicht geladen werden
            </h3>
            <p className="text-copy text-sm max-w-md">{errorMessage}</p>
            <button className="action mt-5" onClick={() => setRetry(value => value + 1)}>Erneut versuchen</button>
          </div>
        ) : (
          <>
            {/* Filters */}
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 mb-6">
              {/* Tabs */}
              <div className="flex w-full flex-wrap gap-1 lg:w-auto">
                {tabs.map((tab) => (
                  <button
                    key={tab}
                    aria-pressed={activeTab === tab}
                    onClick={() => setActiveTab(tab)}
                    className={`min-h-11 flex-1 px-1 sm:flex-none sm:px-4 rounded-md text-sm font-bold transition-colors ${
                      activeTab === tab
                        ? "bg-brand-blue text-white"
                        : "text-slate-600 hover:text-navy hover:bg-surface"
                    }`}
                  >
                    {tab}
                    <span
                      className={`block sm:ml-1.5 sm:inline text-xs ${
                        activeTab === tab ? "text-white" : "text-copy"
                      }`}
                    >
                      ({tabCounts[tab]})
                    </span>
                  </button>
                ))}
              </div>

              {/* Sort */}
              <label className="flex max-w-full items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-copy" />
                <span className="text-sm text-copy">Sortierung:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as "rating" | "price")}
                  className="min-w-0 min-h-11 text-base border border-slate-200 rounded-lg px-2 py-1.5 text-slate-700 focus:outline-none focus:border-brand-focus bg-white"
                >
                  <option value="rating">Bewertung</option>
                  <option value="price">Preis (aufsteigend)</option>
                </select>
              </label>
            </div>

            {/* Grid */}
            {filteredItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-4">
                  <SearchX className="w-7 h-7 text-copy" />
                </div>
                <h3
                  className="text-navy mb-2"
                >
                  Keine Angebote gefunden
                </h3>
                <p className="text-copy text-sm max-w-xs">
                  Für diesen Filter sind keine Angebote verfügbar. Versuchen Sie
                  einen anderen Filter oder ein anderes Datum.
                </p>
                <button
                  onClick={() => setActiveTab("Alle")}
                  className="mt-4 px-4 py-2 text-sm bg-brand-blue text-white rounded-md hover:bg-brand-dark transition-colors"
                >
                  Alle anzeigen
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredItems.map((item) => (
                  <ItemCard
                    key={item.id}
                    requested={item.id === offerId}
                    item={item}
                    isSelected={isSelected(item)}
                    onToggle={handleToggle}
                  />
                ))}
              </div>
            )}
          </>
        )}
        <div className="mt-10"><LegalLinks newTab /></div>
      </main>

      {selectedItems.length > 0 && (
        <div data-request-bar className="fixed inset-x-0 bottom-0 z-20 bg-navy text-white shadow-lg">
          <div className="page-width flex items-center justify-between gap-3 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
            <ShoppingBag className="hidden shrink-0 sm:block" />
            <div className="min-w-0 flex-1" aria-live="polite">
              <strong>{selectedItems.length} {selectedItems.length === 1 ? "Angebot" : "Angebote"}</strong>
              <p className="truncate text-sm">{selectedItems.map(i => i.name).join(", ")}</p>
            </div>
            <button className="action bg-brand-gold px-3 text-sm text-navy hover:bg-white sm:px-6 sm:text-base" onClick={() => setShowModal(true)}>
              Anfrage senden <ArrowRight size={18} />
            </button>
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <RequestModal
          selectedItems={selectedItems}
          dateFrom={dateFrom}
          dateTo={dateTo}
          eventType={eventType}
          onClose={() => setShowModal(false)}
          onSuccess={(submittedType) => {
            setShowModal(false);
            navigate(
              `/success?${dateRangeQuery}&eventType=${encodeURIComponent(
                submittedType
              )}&count=${selectedItems.length}`
            );
          }}
        />
      )}
    </div>
  );
}
