import { differenceInCalendarDays, parseISO } from "date-fns";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "./ui/dialog";
import { EventTypeField } from "./EventSearch";
import { useState } from "react";
import { Send, Loader2, User, Mail, Phone, MessageSquare } from "lucide-react";
import { EventItem } from "../types";
import { useAuth } from "../lib/auth";
import { LegalAcceptance } from "./LegalAcceptance";
import { legalAcceptance, type LegalAcceptanceData } from "../../../api/src/legalDocuments";

interface RequestModalProps {
  selectedItems: EventItem[];
  dateFrom: string;
  dateTo: string;
  eventType: string;
  onClose: () => void;
  onSuccess: (eventType: string) => void;
}

interface FormState {
  name: string;
  email: string;
  phone: string;
  guestCount: string;
  message: string;
}

const INITIAL_FORM: FormState = {
  name: "",
  email: "",
  phone: "",
  guestCount: "",
  message: "",
};

interface SendMailRequest {
  legalAcceptance: LegalAcceptanceData;
  customer: {
    name: string;
    email: string;
    phone: string;
  };
  dateFrom: string;
  dateTo: string;
  eventType: string;
  guestCount: string;
  message: string;
  items: Array<Pick<EventItem, "id">>;
}

function formatDateDE(dateStr: string): string {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-");
  return `${day}.${month}.${year}`;
}

function formatDateRangeDE(dateFrom: string, dateTo: string): string {
  const formattedFrom = formatDateDE(dateFrom);
  const formattedTo = formatDateDE(dateTo);

  if (!formattedFrom || !formattedTo) return "";
  return dateFrom === dateTo ? formattedFrom : `${formattedFrom} - ${formattedTo}`;
}

export function RequestModal({
  selectedItems,
  dateFrom,
  dateTo,
  eventType,
  onClose,
  onSuccess,
}: RequestModalProps) {
  const { session } = useAuth();
  const days = differenceInCalendarDays(parseISO(dateTo), parseISO(dateFrom)) + 1;
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<FormState>>({});
  const [loading, setLoading] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [occasion, setOccasion] = useState(eventType);
  const [submissionError, setSubmissionError] = useState<string | null>(null);

  const validate = (): boolean => {
    const newErrors: Partial<FormState> = {};
    if (!form.name.trim()) newErrors.name = "Bitte geben Sie Ihren Namen ein.";
    if (!form.email.trim()) {
      newErrors.email = "Bitte geben Sie Ihre E-Mail ein.";
    } else if (!/\S+@\S+\.\S+/.test(form.email)) {
      newErrors.email = "Bitte eine gültige E-Mail eingeben.";
    }
    if (!form.phone.trim()) newErrors.phone = "Bitte geben Sie Ihre Telefonnummer ein.";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!termsAccepted || loading || !validate()) return;

    setLoading(true);
    setSubmissionError(null);

    try {
      const req: SendMailRequest = {
        legalAcceptance: legalAcceptance(termsAccepted),
        customer: { name: form.name, email: form.email, phone: form.phone },
        dateFrom,
        dateTo,
        eventType: occasion,
        guestCount: form.guestCount,
        message: form.message,
        items: selectedItems.map(({ id }) => ({ id })),
      };

      const response = await fetch("/api/sendMail", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
        },
        body: JSON.stringify(req),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error ?? "Unknown error");
      }
      onSuccess(occasion);
    } catch (error) {
      console.error("Error sending emails:", error);
      setSubmissionError(
        error instanceof Error ? error.message : "Die Anfrage konnte nicht gesendet werden."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <Dialog open onOpenChange={open => { if (!open) onClose(); }}>
      <DialogContent className="flex max-h-[94dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl">
        <div className="border-b border-line p-4 pr-12 sm:p-6">
          <DialogTitle className="text-2xl">Anfrage senden</DialogTitle>
          <DialogDescription className="mt-2 text-copy">
            {selectedItems.length} {selectedItems.length === 1 ? "Angebot" : "Angebote"} · {formatDateRangeDE(dateFrom, dateTo)} ({days} {days === 1 ? "Tag" : "Tage"})
          </DialogDescription>
        </div>
        <form id="request-form" onSubmit={handleSubmit} className="space-y-5 overflow-y-auto p-4 sm:p-6">
          {/* Selected items summary */}
          <div className="bg-tint border border-tint rounded-md p-4">
            <div className="text-xs font-medium text-brand-dark mb-2">
              IHRE AUSWAHL ({selectedItems.length})
            </div>
            <div className="flex flex-wrap gap-2">
              {selectedItems.map((item) => (
                <span
                  key={item.id}
                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-line rounded-md [overflow-wrap:anywhere] text-sm text-slate-700"
                >
                  {item.name}
                </span>
              ))}
            </div>
            <p className="mt-2 text-sm text-copy">Abweichende Mietzeiten können Sie mit den Anbietern vereinbaren.</p>
          </div>

          <EventTypeField value={occasion} onChange={setOccasion} />
          {/* Form fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="request-name" className="block text-sm text-slate-700 mb-1.5">
                Name *
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-copy" />
                <input
                  type="text"
                  id="request-name" required value={form.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  placeholder="Max Mustermann"
                  className={`w-full pl-10 pr-4 py-2.5 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-brand-focus/30 transition-colors ${
                    errors.name
                      ? "border-red-300 focus:border-red-400"
                      : "border-slate-200 focus:border-brand-focus"
                  }`}
                />
              </div>
              {errors.name && (
                <p className="text-red-500 text-xs mt-1">{errors.name}</p>
              )}
            </div>

            <div>
              <label htmlFor="request-phone" className="block text-sm text-slate-700 mb-1.5">
                Telefonnummer *
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-copy" />
                <input
                  type="tel"
                  id="request-phone" required value={form.phone}
                  onChange={(e) => handleChange("phone", e.target.value)}
                  placeholder="+49 170 1234567"
                  className={`w-full pl-10 pr-4 py-2.5 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-brand-focus/30 transition-colors ${
                    errors.phone
                      ? "border-red-300 focus:border-red-400"
                      : "border-slate-200 focus:border-brand-focus"
                  }`}
                />
              </div>
              {errors.phone && (
                <p className="text-red-500 text-xs mt-1">{errors.phone}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="request-email" className="block text-sm text-slate-700 mb-1.5">
              E-Mail-Adresse *
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-copy" />
              <input
                type="email"
                id="request-email" required value={form.email}
                onChange={(e) => handleChange("email", e.target.value)}
                placeholder="max@beispiel.de"
                className={`w-full pl-10 pr-4 py-2.5 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-brand-focus/30 transition-colors ${
                  errors.email
                    ? "border-red-300 focus:border-red-400"
                    : "border-slate-200 focus:border-brand-focus"
                }`}
              />
            </div>
            {errors.email && (
              <p className="text-red-500 text-xs mt-1">{errors.email}</p>
            )}
          </div>

          <div>
            <label htmlFor="request-guestCount" className="block text-sm text-slate-700 mb-1.5">
              Anzahl der Gäste (ca.)
            </label>
            <input
              type="number"
              id="request-guestCount" value={form.guestCount}
              onChange={(e) => handleChange("guestCount", e.target.value)}
              placeholder="z.B. 80"
              min="1"
              className="w-full px-4 py-2.5 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-brand-focus/30 focus:border-brand-focus transition-colors"
            />
          </div>

          <div>
            <label htmlFor="request-message" className="block text-sm text-slate-700 mb-1.5">
              Nachricht / Besondere Wünsche
            </label>
            <div className="relative">
              <MessageSquare className="absolute left-3 top-3 w-4 h-4 text-copy" />
              <textarea
                id="request-message" value={form.message}
                onChange={(e) => handleChange("message", e.target.value)}
                placeholder="Teilen Sie uns Ihre besonderen Wünsche mit..."
                rows={3}
                className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-brand-focus/30 focus:border-brand-focus transition-colors resize-none"
              />
            </div>
          </div>

          <p className="text-sm text-copy">
            * Pflichtfelder. Alle ausgewählten Anbieter erhalten Ihre Kontaktdaten und
            Angaben zur Feier einschließlich Ihrer Nachricht. Bitte geben Sie keine
            sensiblen Daten wie Gesundheitsangaben an.
          </p>
        </form>
        <div className="space-y-3 border-t border-line p-4 sm:px-6">
          {submissionError && <p role="alert" className="text-sm text-red-600">{submissionError}</p>}
          <LegalAcceptance form="request-form" checked={termsAccepted} onChange={setTermsAccepted} disabled={loading} />
          <button type="submit" form="request-form" disabled={loading || !termsAccepted} className="action w-full">
            {loading ? (
              <><Loader2 className="size-4 animate-spin" /> Wird gesendet …</>
            ) : (
              <><Send className="size-4" /> Anfrage senden</>
            )}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
