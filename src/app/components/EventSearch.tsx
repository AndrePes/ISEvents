import { useState } from "react";
import { useNavigate } from "react-router";
import { ArrowRight, CalendarDays, Check, ChevronDown } from "lucide-react";
import { format, isSameDay, startOfDay } from "date-fns";
import type { DateRange } from "react-day-picker";
import { DateRangePicker } from "./ui/calendar";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "./ui/dialog";
import { useIsMobile } from "./ui/use-mobile";
import { EVENT_TYPES } from "../types";
import { PrivacyLink } from "./PrivacyLink";

export function EventTypeField({ value, onChange }: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block text-sm text-copy">
      Anlass (optional)
      <select value={value} onChange={event => onChange(event.target.value)}
        className="mt-1.5 block min-h-12 w-full rounded-md border border-slate-400 bg-white px-3 text-base text-navy">
        <option value="">Kein Anlass angegeben</option>
        {EVENT_TYPES.map(type => <option key={type}>{type}</option>)}
      </select>
    </label>
  );
}

function dateLabel(range?: DateRange) {
  if (!range?.from) return "Zeitraum wählen";
  if (!range.to || isSameDay(range.from, range.to)) return format(range.from, "dd.MM.yyyy");
  return format(range.from, "dd.MM.yy") + " – " + format(range.to, "dd.MM.yy");
}

export function EventSearch({ offer, onClose }: {
  offer?: { id: string; name: string };
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const mobile = useIsMobile();
  const [range, setRange] = useState<DateRange>();
  const [eventType, setEventType] = useState("");
  const [open, setOpen] = useState(false);

  function search() {
    if (!range?.from) {
      setOpen(true);
      return;
    }
    const query = new URLSearchParams({
      dateFrom: format(range.from, "yyyy-MM-dd"),
      dateTo: format(range.to ?? range.from, "yyyy-MM-dd"),
    });
    if (eventType) query.set("eventType", eventType);
    if (offer) query.set("offer", offer.id);
    navigate("/catalog?" + query);
  }

  return (
    <>
      <div className="event-search">
        <button className="date-field" onClick={() => setOpen(true)} aria-haspopup="dialog">
          <CalendarDays size={21} />
          {dateLabel(range)}
          <ChevronDown className="ml-auto" size={16} />
        </button>
        <button className="action" onClick={search}>
          Angebote finden <ArrowRight size={21} />
        </button>
      </div>
      <p className="search-note"><Check size={18} /> Kostenlos und unverbindlich anfragen</p>
      {eventType && <button className="mt-2 text-sm text-brand-dark underline" onClick={() => setOpen(true)}>Anlass: {eventType} ändern</button>}
      <Dialog open={open || !!offer} onOpenChange={next => {
        setOpen(next);
        if (!next) onClose();
      }}>
        <DialogContent className="max-h-[94dvh] gap-3 overflow-y-auto p-4 sm:max-w-fit sm:p-6">
          <DialogTitle className="pr-10 text-2xl">Zeitraum wählen</DialogTitle>
          <DialogDescription className="max-w-sm text-copy">
            {offer && <strong className="block break-words">{offer.name}</strong>}
            Wählen Sie einen Tag oder den ersten und letzten Tag Ihrer Feier.
          </DialogDescription>
          <DateRangePicker
            selected={range}
            onSelect={setRange}
            numberOfMonths={mobile ? 1 : 2}
            disabled={{ before: startOfDay(new Date()) }}
            className="mx-auto p-0"
          />
          <div className="flex items-center justify-between gap-2 text-sm" aria-live="polite">
            <strong>{dateLabel(range)}</strong>
            <button disabled={!range} className="min-h-10 text-brand-dark underline disabled:opacity-50" onClick={() => setRange(undefined)}>Zurücksetzen</button>
          </div>
          <EventTypeField value={eventType} onChange={setEventType} />
          <p className="max-w-sm text-sm text-copy">
            Zeitraum und gewählter Anlass erscheinen in der Webadresse. <PrivacyLink />
          </p>
          <button disabled={!range?.from} className="action" onClick={search}>
            {offer ? "Verfügbarkeit prüfen" : "Angebote finden"} <ArrowRight size={20} />
          </button>
        </DialogContent>
      </Dialog>
    </>
  );
}
