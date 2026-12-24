import { PhotoEditor } from "../components/PhotoEditor";
import { LegalLinks } from "../components/LegalLinks";
import { gallery, type Photo } from "../lib/catalogPhotos";
import { formatOfferPrice } from "../lib/formatOfferPrice";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "../components/ui/dialog";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  ArrowLeft,
  Edit,
  Loader2,
  LogOut,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { Checkbox } from "../components/ui/checkbox";
import { ProviderRequests } from "../components/ProviderRequests";
import { ProviderSubscription } from "../components/SubscriptionPlans";
import { canPublishOffer, fetchSubscriptionPlans, type SubscriptionPlan } from "../lib/subscriptions";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import { EquipmentServiceRow, EVENT_TYPES, ProviderOfferFormValues, ProviderRow } from "../types";
import { useAuth } from "../lib/auth";
import {
  saveProviderOffer,
  deleteProviderOffers,
  fetchProviderOffers,
  fetchProviderProfile,
  updateProviderProfile,
} from "../lib/providerRepository";

type ProfileForm = Pick<ProviderRow, "name" | "email" | "phone" | "street" | "city" | "cityCode">;

const EMPTY_PROFILE: ProfileForm = {
  name: "",
  email: "",
  phone: "",
  street: "",
  city: "",
  cityCode: "",
};

const EMPTY_OFFER: ProviderOfferFormValues = {
  visible: true,
  name: "",
  category: "Ausstattung",
  subcategory: "",
  description: "",
  price: "",
  priceUnit: "pro Event",
  imageUrl: "",
  suitableFor: [],
  bookedDates: [],
  highlights: [],
};

const SUBCATEGORY_OPTIONS = [
  "Zelt & Überdachung",
  "Musik & Entertainment",
  "Gastronomie",
  "Dekoration",
  "Beleuchtung & Technik",
  "Möbel & Ausstattung",
  "Foto & Video",
  "Sicherheit & Ordnung",
  "Kinderbetreuung",
];

const PRICE_UNIT_OPTIONS = ["Pro Stunde", "Pro Tag", "pro Event"];

function toTextList(values: unknown): string {
  return Array.isArray(values)
    ? values.filter((value): value is string => typeof value === "string").join("\n")
    : "";
}

function fromTextList(value: string): string[] {
  return value
    .split(/\n|,/)
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function toOfferForm(offer: EquipmentServiceRow): ProviderOfferFormValues {
  return {
    id: offer.id,
    visible: offer.visible === true,
    name: offer.name ?? "",
    category: offer.category === "Dienstleistung" ? "Dienstleistung" : "Ausstattung",
    subcategory: offer.subcategory ?? "",
    description: offer.description ?? "",
    price: offer.price == null ? "" : String(offer.price),
    priceUnit: offer.priceUnit ?? "pro Event",
    imageUrl: gallery(offer).length ? "" : offer.imageUrl ?? "",
    suitableFor: fromTextList(toTextList(offer.suitableFor)),
    bookedDates: fromTextList(toTextList(offer.bookedDates)),
    highlights: fromTextList(toTextList(offer.highlights)),
  };
}

function OfferModal({
  offer,
  canPublish,
  initialPhotos,
  photoLimit,
  onClose,
  onSave,
}: {
  offer: ProviderOfferFormValues;
  canPublish: boolean;
  initialPhotos: Photo[];
  photoLimit: number;
  onClose: () => void;
  onSave: (offer: ProviderOfferFormValues, photos: Photo[]) => Promise<void>;
}) {
  const [photos, setPhotos] = useState(initialPhotos);
  const [compressing, setCompressing] = useState(false);
  const [form, setForm] = useState(offer);
  const [suitableForText, setSuitableForText] = useState(offer.suitableFor.join("\n"));
  const [highlightsText, setHighlightsText] = useState(offer.highlights.join("\n"));
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (loading || compressing) return;

    if (!form.name.trim() || !form.subcategory.trim() || !form.price.trim()) {
      setError("Bitte füllen Sie Name, Unterkategorie und Preis aus.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await onSave({
        ...form,
        suitableFor: fromTextList(suitableForText),
        bookedDates: form.bookedDates,
        highlights: fromTextList(highlightsText),
      }, photos);
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Das Angebot konnte nicht gespeichert werden."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open onOpenChange={open => { if (!open && !loading) onClose(); }}>
      <DialogContent className="max-h-[94dvh] gap-0 overflow-y-auto p-0 sm:max-w-3xl">
        <div className="border-b border-line p-4 pr-12 sm:p-6">
          <DialogTitle className="text-2xl">{form.id ? "Angebot bearbeiten" : "Angebot hinzufügen"}</DialogTitle>
          <DialogDescription className="mt-2 text-copy">
            Sichtbarkeit, Preis und Event-Eignung verwalten.
          </DialogDescription>
        </div>
        <form onSubmit={handleSubmit}>
          <fieldset disabled={loading} className="grid min-w-0 gap-4 p-4 sm:p-6 md:grid-cols-2">
            <label className="md:col-span-2">
              <span className="mb-1.5 block text-sm text-copy">Name</span>
              <input
                value={form.name}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                className="w-full rounded-md border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-brand-blue"
              />
            </label>

            <label>
              <span className="mb-1.5 block text-sm text-copy">Kategorie</span>
              <select
                value={form.category}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    category: event.target.value as ProviderOfferFormValues["category"],
                  }))
                }
                className="w-full rounded-md border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-brand-blue"
              >
                <option value="Ausstattung">Ausstattung</option>
                <option value="Dienstleistung">Dienstleistung</option>
              </select>
            </label>

            <label>
              <span className="mb-1.5 block text-sm text-copy">Unterkategorie</span>
              <select
                value={form.subcategory}
                onChange={(event) =>
                  setForm((current) => ({ ...current, subcategory: event.target.value }))
                }
                className="w-full rounded-md border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-brand-blue"
              >
                <option value="">Unterkategorie auswählen</option>
                {SUBCATEGORY_OPTIONS.map((subcategory) => (
                  <option key={subcategory} value={subcategory}>
                    {subcategory}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span className="mb-1.5 block text-sm text-copy">Preis</span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={(event) =>
                  setForm((current) => ({ ...current, price: event.target.value }))
                }
                className="w-full rounded-md border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-brand-blue"
              />
            </label>

            <label>
              <span className="mb-1.5 block text-sm text-copy">Preiseinheit</span>
              <select
                value={form.priceUnit}
                onChange={(event) =>
                  setForm((current) => ({ ...current, priceUnit: event.target.value }))
                }
                className="w-full rounded-md border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-brand-blue"
              >
                {PRICE_UNIT_OPTIONS.map((priceUnit) => (
                  <option key={priceUnit} value={priceUnit}>
                    {priceUnit}
                  </option>
                ))}
              </select>
            </label>

            <label className="md:col-span-2">
              <span className="mb-1.5 block text-sm text-copy">Beschreibung</span>
              <textarea
                value={form.description}
                onChange={(event) =>
                  setForm((current) => ({ ...current, description: event.target.value }))
                }
                className="min-h-24 w-full rounded-md border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-brand-blue"
              />
            </label>

            <PhotoEditor photos={photos} limit={photoLimit} legacyUrl={form.imageUrl}
              busy={compressing} onBusy={setCompressing}
              onChange={(next, imageUrl) => {
                setPhotos(next);
                setForm(current => ({ ...current, imageUrl }));
              }}
            />

            <label>
              <span className="mb-1.5 block text-sm text-copy">Passende Eventtypen</span>
              <textarea
                value={suitableForText}
                onChange={(event) => setSuitableForText(event.target.value)}
                placeholder={EVENT_TYPES.join(", ")}
                className="min-h-24 w-full rounded-md border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-brand-blue"
              />
            </label>

            <label className="md:col-span-2">
              <span className="mb-1.5 block text-sm text-copy">Highlights</span>
              <textarea
                value={highlightsText}
                onChange={(event) => setHighlightsText(event.target.value)}
                className="min-h-20 w-full rounded-md border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-brand-blue"
              />
            </label>

            <label className="flex items-center gap-3 rounded-md border border-slate-200 px-3 py-3">
              <Checkbox
                checked={form.visible}
                disabled={!canPublish}
                onCheckedChange={(checked) =>
                  setForm((current) => ({ ...current, visible: checked === true }))
                }
              />
              <span className="text-sm text-slate-700">
                Im Katalog sichtbar
                {!canPublish && (
                  <span className="block text-sm text-copy">
                    Kein Katalogplatz verfügbar. Das Angebot bleibt ausgeblendet.
                  </span>
                )}
              </span>
            </label>
          </fieldset>

          <div className="border-t border-line px-6 py-4">
            {error && <p role="alert" className="mb-3 text-sm text-red-700">{error}</p>}
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="rounded-md border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-surface"
              >
                Abbrechen
              </button>
              <button
                type="submit"
                disabled={loading || compressing}
                className="flex items-center justify-center gap-2 rounded-md bg-brand-blue px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-dark disabled:opacity-70"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                {loading ? "Wird gespeichert …" : "Speichern"}
              </button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ProviderPage() {
  const navigate = useNavigate();
  const { user, session, loading: authLoading, signOut } = useAuth();
  const [profile, setProfile] = useState<ProfileForm>(EMPTY_PROFILE);
  const [offers, setOffers] = useState<EquipmentServiceRow[]>([]);
  const [plan, setPlan] = useState<SubscriptionPlan | null>(null);
  const [selectedOfferIds, setSelectedOfferIds] = useState<Array<string | number>>([]);
  const [editingOffer, setEditingOffer] = useState<ProviderOfferFormValues | null>(null);
  const [pageLoading, setPageLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/login", { replace: true });
    }
  }, [authLoading, navigate, user]);

  const loadProviderData = async (providerId: string) => {
    setPageLoading(true);
    setError("");

    try {
      const [providerProfile, providerOffers, plans] = await Promise.all([
        fetchProviderProfile(providerId),
        fetchProviderOffers(providerId),
        fetchSubscriptionPlans().catch(() => null),
      ]);

      setPlan(plans?.find((item) => item.id === providerProfile?.subscription_plan_id) ?? null);
      setProfile({
        name: providerProfile?.name ?? "",
        email: providerProfile?.email ?? user?.email ?? "",
        phone: providerProfile?.phone ?? "",
        street: providerProfile?.street ?? "",
        city: providerProfile?.city ?? "",
        cityCode: providerProfile?.cityCode ?? "",
      });
      setOffers(providerOffers);
      setSelectedOfferIds([]);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Ihre Profildaten konnten nicht geladen werden."
      );
    } finally {
      setPageLoading(false);
    }
  };

  useEffect(() => {
    if (user?.id) {
      loadProviderData(user.id);
    }
  }, [user?.id]);

  const allSelected = useMemo(
    () => offers.length > 0 && selectedOfferIds.length === offers.length,
    [offers.length, selectedOfferIds.length]
  );

  const visibleCount = offers.filter((offer) => offer.visible === true).length;
  const hasSpace = canPublishOffer(plan, visibleCount);

  const handleProfileSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (!user?.id) return;
    if (!profile.name?.trim() || !profile.email?.trim() || !profile.phone?.trim()) {
      setError("Bitte füllen Sie Name, E-Mail und Telefonnummer aus.");
      return;
    }

    setSavingProfile(true);
    setError("");
    setNotice("");

    try {
      await updateProviderProfile(user.id, {
        name: profile.name.trim(),
        email: profile.email.trim(),
        phone: profile.phone.trim(),
        street: profile.street?.trim() ?? "",
        city: profile.city?.trim() ?? "",
        cityCode: profile.cityCode?.trim() ?? "",
      });
      setNotice("Kontaktdaten gespeichert.");
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Ihre Kontaktdaten konnten nicht gespeichert werden."
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveOffer = async (offer: ProviderOfferFormValues, photos: Photo[]) => {
    if (!user?.id) return;

    await saveProviderOffer(user.id, offer, photos, offers.find(row => row.id === offer.id));

    setEditingOffer(null);
    await loadProviderData(user.id);
    setNotice("Angebot gespeichert.");
  };

  const handleDeleteOffers = async () => {
    if (!user?.id || selectedOfferIds.length === 0) return;
    const confirmed = window.confirm("Ausgewählte Angebote wirklich löschen?");

    if (!confirmed) return;

    try {
      await deleteProviderOffers(user.id, offers.filter(row => selectedOfferIds.includes(row.id)));
      await loadProviderData(user.id);
      setNotice("Ausgewählte Angebote gelöscht.");
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Die Angebote konnten nicht gelöscht werden."
      );
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/", { replace: true });
  };

  if (authLoading || pageLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface">
        <div className="flex items-center gap-3 text-slate-600">
          <Loader2 className="h-5 w-5 animate-spin text-brand-blue" />
          Profil wird geladen...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface">
      <header className="sticky top-0 z-30 border-b border-line bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4">
          <div className="flex items-center gap-2 sm:gap-4">
            <Link
              to="/"
              className="flex min-h-11 min-w-8 items-center gap-1.5 text-sm text-brand-dark"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="sr-only sm:not-sr-only">Zurück</span>
            </Link>
            <div className="h-5 w-px bg-slate-200" />
            <img src="images/isevents_logo.svg" alt="ISEvents" width="120" className="w-24 sm:w-30" />
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="flex items-center gap-2 rounded-md border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-surface"
          >
            <LogOut className="h-4 w-4" />
            Abmelden
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-8">
          <h1
            className="mb-1 text-navy"
            style={{
              fontSize: "clamp(1.8rem, 4vw, 2.8rem)",
              fontWeight: 700,
            }}
          >
            Anbieter-Profil
          </h1>
          <p className="text-sm text-copy">
            Verwalten Sie Ihre Kontaktdaten und alle Angebote im Katalog.
          </p>
          <LegalLinks newTab />
        </div>

        {(error || notice) && (
          <div
            className={`mb-6 rounded-md border px-4 py-3 text-sm ${
              error
                ? "border-red-100 bg-red-50 text-red-600"
                : "border-emerald-100 bg-emerald-50 text-emerald-700"
            }`}
          >
            {error || notice}
          </div>
        )}

        <ProviderSubscription plan={plan} visibleCount={visibleCount} />

        <form
          onSubmit={handleProfileSubmit}
          className="mb-8 rounded-lg border border-line bg-white p-4 sm:p-6"
        >
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <h2
              className="text-navy"
            >
              Kontaktdaten
            </h2>
            <button
              type="submit"
              disabled={savingProfile}
              className="flex items-center gap-2 rounded-md bg-brand-blue px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-brand-dark disabled:opacity-70"
            >
              {savingProfile ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Speichern
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[
              ["name", "Name des Anbieters"],
              ["email", "E-Mail"],
              ["phone", "Telefon"],
              ["street", "Straße"],
              ["cityCode", "PLZ"],
              ["city", "Ort"],
            ].map(([field, label]) => (
              <label key={field}>
                <span className="mb-1.5 block text-sm text-copy">{label}</span>
                <input
                  type={field === "email" ? "email" : "text"}
                  value={profile[field as keyof ProfileForm] ?? ""}
                  onChange={(event) =>
                    setProfile((current) => ({
                      ...current,
                      [field]: event.target.value,
                    }))
                  }
                  className="w-full rounded-md border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-brand-blue"
                />
              </label>
            ))}
          </div>
        </form>

        <section className="rounded-lg border border-line bg-white p-4 sm:p-6">
          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2
                className="text-navy"
              >
                Angebote
              </h2>
              <p className="mt-1 text-sm text-copy">
                {offers.length} Angebote in Ihrem Profil
              </p>
            </div>
          </div>

          {plan && !hasSpace && (
            <p className="mb-4 rounded-md bg-tint px-4 py-3 text-sm text-navy">
              {visibleCount === plan.max_offers ? "Alle Katalogplätze sind belegt." : "Sie haben Ihr Kataloglimit überschritten."}{" "}
              Blenden Sie Angebote aus oder wechseln Sie den Tarif, um weitere zu veröffentlichen.
            </p>
          )}

          <Table className="offer-table">
            <TableHeader>
              <TableRow>
                <TableHead className="w-10">
                  <Checkbox
                    aria-label="Alle Angebote auswählen"
                    checked={allSelected}
                    onCheckedChange={(checked) =>
                      setSelectedOfferIds(checked ? offers.map((offer) => offer.id) : [])
                    }
                  />
                  <span className="ml-3 min-[861px]:hidden">Alle auswählen</span>
                </TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Kategorie</TableHead>
                <TableHead>Preis</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Aktion</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {offers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-10 text-center text-copy">
                    Noch keine Angebote vorhanden.
                  </TableCell>
                </TableRow>
              ) : (
                offers.map((offer) => {
                  const selected = selectedOfferIds.includes(offer.id);

                  return (
                    <TableRow key={offer.id} data-state={selected ? "selected" : undefined}>
                      <TableCell>
                        <Checkbox
                          aria-label={offer.name ?? "Angebot auswählen"}
                          checked={selected}
                          onCheckedChange={(checked) =>
                            setSelectedOfferIds((current) =>
                              checked
                                ? [...current, offer.id]
                                : current.filter((id) => id !== offer.id)
                            )
                          }
                        />
                      </TableCell>
                      <TableCell className="font-medium text-slate-800">{offer.name}</TableCell>
                      <TableCell>{offer.category}</TableCell>
                      <TableCell>{formatOfferPrice(Number(offer.price) || 0, offer.priceUnit ?? "Event")}</TableCell>
                      <TableCell>
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                            offer.visible
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-copy"
                          }`}
                        >
                          {offer.visible ? "Sichtbar" : "Ausgeblendet"}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <button
                          type="button"
                          onClick={() => setEditingOffer(toOfferForm(offer))}
                          className="inline-flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-surface"
                        >
                          <Edit className="h-4 w-4" />
                          Bearbeiten
                        </button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => setEditingOffer({ ...EMPTY_OFFER, visible: hasSpace })}
              className="flex items-center justify-center gap-2 rounded-md bg-brand-blue px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-dark"
            >
              <Plus className="h-4 w-4" />
              {hasSpace ? "Hinzufügen" : "Ausgeblendet hinzufügen"}
            </button>
            <button
              type="button"
              onClick={handleDeleteOffers}
              disabled={selectedOfferIds.length === 0}
              className="flex items-center justify-center gap-2 rounded-md border border-red-200 px-4 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4" />
              Löschen
            </button>
          </div>
        </section>
        {user && session && <ProviderRequests key={user.id} providerId={user.id} token={session.access_token} />}
      </main>

      {editingOffer && (
        <OfferModal
          offer={editingOffer}
          initialPhotos={offers.filter(row => row.id === editingOffer.id).flatMap(gallery)}
          photoLimit={plan?.max_photos_per_offer ?? 0}
          canPublish={editingOffer.visible || hasSpace}
          onClose={() => setEditingOffer(null)}
          onSave={handleSaveOffer}
        />
      )}
    </div>
  );
}
