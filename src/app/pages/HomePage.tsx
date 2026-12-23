import { useEffect, useState } from "react";
import { Link, Navigate, useLocation } from "react-router";
import { ArrowUpRight, LogOut, MapPin, Menu, User } from "lucide-react";
import { EventSearch } from "../components/EventSearch";
import { ItemCard } from "../components/ItemCard";
import { Popover, PopoverContent, PopoverTrigger } from "../components/ui/popover";
import { useAuth } from "../lib/auth";
import { fetchCatalogItems } from "../lib/catalogRepository";
import type { EventItem } from "../types";

const steps = [
  ["Termin wählen", "Geben Sie den Tag oder Zeitraum Ihrer Feier an."],
  ["Angebote auswählen", "Stellen Sie zusammen, was Sie für Ihr Fest brauchen."],
  ["Eine Anfrage senden", "Ihre Anfrage geht an alle ausgewählten Anbieter."],
];

function HomeHeader() {
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const links = (
    <>
      <a href="#wie-es-funktioniert">So funktioniert’s</a>
      <a href="#kontakt">Kontakt</a>
      <Link to={user ? "/profile" : "/login"} className="account-link">
        <User size={21} /> {user ? "Profil" : "Anmelden"}
      </Link>
      {user && <button onClick={signOut}><LogOut size={18} /> Abmelden</button>}
      <Link to="/anbieter" className="provider-link">Für Anbieter <ArrowUpRight size={21} /></Link>
    </>
  );

  return (
    <header className="border-b border-line">
      <div className="page-width home-header">
        <a href="/"><img src="/images/isevents_logo.svg" width="161" height="49" alt="ISEvents" /></a>
        <nav className="home-nav" aria-label="Hauptnavigation">{links}</nav>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger className="menu-toggle"><span>Menü</span><Menu size={21} /></PopoverTrigger>
          <PopoverContent align="end" className="w-64" aria-label="Navigation">
            <nav className="mobile-nav" aria-label="Hauptnavigation" onClick={() => setOpen(false)}>
              {links}
            </nav>
          </PopoverContent>
        </Popover>
      </div>
    </header>
  );
}

function RegionalOffers({ onChoose }: { onChoose: (offer: EventItem) => void }) {
  const [items, setItems] = useState<EventItem[]>([]);
  const [category, setCategory] = useState("");
  useEffect(() => {
    let active = true;
    fetchCatalogItems({ limit: 12 })
      .then(data => { if (active) setItems(data); })
      .catch(() => { /* The search remains available without a preview. */ });
    return () => { active = false; };
  }, []);

  if (!items.length) return null;
  // Show different categories first, then fill any remaining places with recent offers.
  const categories = new Set<string>();
  const distinct = items.filter(item => {
    const category = item.subcategory || item.category;
    if (categories.has(category)) return false;
    categories.add(category);
    return true;
  });
  const featured = category
    ? items.filter(item => (item.subcategory || item.category) === category)
    : [...distinct, ...items.filter(item => !distinct.includes(item))].slice(0, 3);

  return (
    <section className="page-width py-12 md:py-20" id="angebote">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-3xl font-extrabold md:text-4xl">Angebote aus der Region</h2>
        {categories.size > 1 && (
          <select aria-label="Kategorie der Vorschau" value={category}
            onChange={event => setCategory(event.target.value)}
            className="min-h-12 max-w-full rounded-md border border-line bg-white px-3 text-base">
            <option value="">Alle Kategorien</option>
            {Array.from(categories, name => <option key={name}>{name}</option>)}
          </select>
        )}
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {featured.map(item => (
          <ItemCard key={item.id} item={item} preview isSelected={false} onToggle={onChoose} />
        ))}
      </div>
    </section>
  );
}

export function HomePage() {
  const { hash } = useLocation();
  const [offer, setOffer] = useState<EventItem>();
  if (hash === "#abos") return <Navigate to="/anbieter#abos" replace />;

  return (
    <>
      <HomeHeader />
      <main>
        <section className="page-width hero">
          <div className="hero-copy">
            <p className="location"><MapPin size={21} />Gifhorn, Isenbüttel und Umgebung</p>
            <h1>Zelt, DJ und mehr<br /><span>für Ihre Feier<span className="text-brand-gold">.</span></span></h1>
            <p className="hero-intro">Wählen Sie Ausstattung und Services für Ihr Fest und fragen Sie mehrere Anbieter auf einmal an.</p>
            <EventSearch offer={offer} onClose={() => setOffer(undefined)} />
          </div>
          <figure className="ticket">
            <img src="/images/hero_image.jpg" alt="Festzelte auf einer Wiese unter Bäumen" />
            <figcaption>
              <div><small>Ausstattung</small><strong>Zelte &amp; Überdachungen</strong></div>
              <span className="barcode" aria-hidden="true" />
            </figcaption>
          </figure>
        </section>

        <section id="wie-es-funktioniert" className="bg-surface" aria-label="So funktioniert’s">
          <ol className="page-width steps">
            {steps.map(([title, description], index) => (
              <li key={title}>
                <span aria-hidden="true">0{index + 1}</span>
                <div><h2>{title}</h2><p>{description}</p></div>
              </li>
            ))}
          </ol>
        </section>
        <RegionalOffers onChoose={setOffer} />
      </main>
      <footer id="kontakt" className="bg-navy text-white">
        <div className="page-width flex flex-wrap items-center justify-between gap-6 py-10">
          <div>
            <h2 className="mb-1 text-2xl">Fragen zu ISEvents?</h2>
            <a className="text-brand-gold hover:underline" href="mailto:info@isevents.de">info@isevents.de</a>
          </div>
          <Link className="inline-flex items-center gap-2 hover:underline" to="/anbieter">Anbieter werden <ArrowUpRight size={18} /></Link>
          <Link className="hover:underline" to="/anbieter#abos">Abos vergleichen</Link>
          <Link className="hover:underline" to="/datenschutz">Datenschutz</Link>
          <span className="text-sm">© {new Date().getFullYear()} ISEvents</span>
        </div>
      </footer>
    </>
  );
}
