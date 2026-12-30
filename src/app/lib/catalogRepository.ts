import { gallery, photoUrl } from "./catalogPhotos";
import {
  EquipmentServiceRow,
  EventItem,
  Provider,
  ProviderRow,
} from "../types";
import { getSupabaseClient } from "./supabase";

function toStringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((entry): entry is string => typeof entry === "string")
    : [];
}

function toNumber(value: number | string | null): number {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (typeof value === "string") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

type CatalogProvider = Pick<ProviderRow, "id" | "name" | "city">;

function toProvider(row?: CatalogProvider): Provider {
  return {
    id: row?.id,
    name: row?.name ?? "",
    email: "",
    phone: "",
    city: row?.city ?? "",
  };
}

function toEventItem(
  service: EquipmentServiceRow,
  providersById: Map<string, CatalogProvider>
): EventItem | null {
  if (!service || !providersById) {
    console.error("Failed to create EventItem. One or more parameters are null or undefined.");
    return null;
  }

  if (
    service.category !== "Ausstattung" &&
    service.category !== "Dienstleistung"
  ) {
    console.error("Event catgeory not set for event:", service)
    return null;
  }

  const photos = gallery(service);
  return {
    id: String(service.id),
    visible: service.visible,
    name: service.name ?? "",
    category: service.category,
    subcategory: service.subcategory ?? "",
    description: service.description ?? "",
    pricePerEvent: toNumber(service.price),
    priceUnit: service.priceUnit ?? "",
    photos,
    image: photos.length ? photoUrl(photos[0], "thumbnail") : service.imageUrl?.trim() || "",
    provider: toProvider(
      service.providerId ? providersById.get(service.providerId) : undefined
    ),
    suitableFor: toStringArray(service.suitableFor),
    bookedDates: toStringArray(service.bookedDates),
    rating: toNumber(service.rating),
    reviewCount: toNumber(service.reviewCount),
    highlights: toStringArray(service.highlights),
  };
}

export async function fetchCatalogItems({
  dateFrom, dateTo = dateFrom, limit,
}: { dateFrom?: string; dateTo?: string; limit?: number } = {}): Promise<EventItem[]> {
  const supabase = getSupabaseClient();

  const query = supabase
    .from("EquipmentServices")
    .select("*, photos:EquipmentServiceImages(id, storagePath, sortOrder)")
    .not("photos.sortOrder", "is", null)
    .eq("visible", true)
    .order("created_at", { ascending: false });

  const { data: services, error: servicesError } = await (limit ? query.limit(limit) : query);
  if (servicesError) {
    throw new Error(servicesError.message);
  }

  const serviceRows = (services ?? []) as EquipmentServiceRow[];
  const visibleServiceRows = serviceRows.filter(
    (service) => service.visible === true
  );
  
  // Extract all provider ids from EquipmentServices
  const providerIds = Array.from(
    new Set(
      visibleServiceRows
        .map((service) => service.providerId)
        .filter((providerId): providerId is string => Boolean(providerId))
    )
  );

  let providerRows: CatalogProvider[] = [];

  if (providerIds.length > 0) {
    const { data: providers, error: providersError } = await supabase
      .from("Provider")
      .select("id, name, city")
      .in("id", providerIds);

    if (providersError) {
      throw new Error(providersError.message);
    }

    providerRows = providers ?? [];
  }

  const providersById = new Map(
    providerRows.map((provider) => [provider.id, provider])
  );

  const items = visibleServiceRows
    .map((service) => toEventItem(service, providersById))
    .filter((item): item is EventItem => Boolean(item));

  if (!dateFrom || !dateTo) {
    return items;
  }

  return filterAvailableItems(items, dateFrom, dateTo);
}

export function filterAvailableItems(
  items: EventItem[],
  dateFrom: string,
  dateTo = dateFrom
): EventItem[] {
  const [rangeStart, rangeEnd] =
    dateFrom <= dateTo ? [dateFrom, dateTo] : [dateTo, dateFrom];

  return items.filter(
    (item) =>
      !item.bookedDates.some(
        (bookedDate) => bookedDate >= rangeStart && bookedDate <= rangeEnd
      )
  );
}
