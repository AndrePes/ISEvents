import { CatalogGallery } from "./CatalogGallery";
import { formatOfferPrice } from "../lib/formatOfferPrice";
import { useState } from "react";
import { Check, Star, CalendarDays, Plus, Package, Handshake } from "lucide-react";
import { EventItem } from "../types";

interface ItemCardProps {
  item: EventItem;
  preview?: boolean;
  requested?: boolean;
  isSelected: boolean;
  onToggle: (item: EventItem) => void;
}

export function ItemCard({ item, isSelected, onToggle, preview, requested }: ItemCardProps) {
  const [failedImage, setFailedImage] = useState("");
  const Fallback = item.category === "Ausstattung" ? Package : Handshake;
  const Icon = preview ? CalendarDays : isSelected ? Check : Plus;
  return (
    <article id={requested ? "requested-offer" : undefined} className={`flex min-w-0 flex-col overflow-hidden rounded-lg border bg-white [overflow-wrap:anywhere] ${isSelected ? "border-brand-blue ring-1 ring-brand-blue" : "border-line"}`}>
      {requested && <strong className="bg-brand-gold px-5 py-2">Ihr gewähltes Angebot</strong>}
      {item.image && item.image !== failedImage ? (
        item.photos?.length ? (
          <CatalogGallery name={item.name} photos={item.photos} onError={() => setFailedImage(item.image)} />
        ) : <img src={item.image} alt={item.name} loading="lazy"
          onError={() => setFailedImage(item.image)} className="aspect-[16/10] w-full object-cover" />
      ) : (
        <div className="flex aspect-[16/10] items-center justify-center bg-tint text-brand-dark" aria-hidden="true">
          <Fallback size={60} strokeWidth={1.25} />
        </div>
      )}
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <div className="text-sm font-bold text-brand-dark">
            {item.subcategory || item.category}
          </div>
          <h3 className="mt-1 text-[22px] leading-tight">{item.name}</h3>
          <p className="mt-1 text-sm text-copy">
            {[item.provider.name, item.provider.city].filter(Boolean).join(" · ")}
          </p>
        </div>
        {item.description && <p className={preview ? "line-clamp-2 text-copy" : "text-copy"}>{item.description}</p>}
        {!preview && !!item.highlights.length && (
          <ul className="space-y-1">
            {item.highlights.map((highlight, index) => (
              <li key={index} className="flex items-start gap-2 text-sm text-copy">
                <Check className="mt-0.5 size-4 shrink-0 text-brand-dark" />{highlight}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-auto border-t border-line pt-4">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <strong className="text-lg">ab {formatOfferPrice(item.pricePerEvent, item.priceUnit)}</strong>
            {item.reviewCount > 0 && (
              <span className="inline-flex items-center gap-1 text-sm">
                <Star className="size-4 fill-brand-gold text-brand-ochre" />
                {item.rating.toLocaleString("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} ({item.reviewCount})
              </span>
            )}
          </div>
          <button onClick={() => onToggle(item)} aria-pressed={preview ? undefined : isSelected}
            className={`action w-full ${isSelected ? "bg-navy" : ""}`}>
            <Icon className="size-5 shrink-0" />
            {preview ? "Termin prüfen" : isSelected ? "Ausgewählt" : "Zur Anfrage hinzufügen"}
          </button>
        </div>
      </div>
    </article>
  );
}
