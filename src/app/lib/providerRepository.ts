import { clearExpiredUploads, gallery, removeFiles, saveGallery, type Photo } from "./catalogPhotos";
import { EquipmentServiceRow, ProviderOfferFormValues, ProviderRow } from "../types";
import { getSupabaseClient } from "./supabase";

function cleanStringList(values: string[]): string[] {
  return values.map((value) => value.trim()).filter(Boolean);
}

export async function fetchProviderProfile(providerId: string): Promise<ProviderRow | null> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("Provider")
    .select("*")
    .eq("id", providerId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data as ProviderRow | null;
}

export async function updateProviderProfile(
  providerId: string,
  profile: Pick<ProviderRow, "name" | "email" | "phone" | "street" | "city" | "cityCode">
): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase
    .from("Provider")
    .update(profile)
    .eq("id", providerId);

  if (error) {
    throw new Error(error.message);
  }
}

export async function fetchProviderOffers(providerId: string): Promise<EquipmentServiceRow[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("EquipmentServices")
    .select("*, photos:EquipmentServiceImages(id, storagePath, sortOrder, created_at)")
    .eq("providerId", providerId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as EquipmentServiceRow[];
}

function toOfferPayload(providerId: string, offer: ProviderOfferFormValues) {
  return {
    visible: offer.visible,
    name: offer.name.trim(),
    category: offer.category,
    subcategory: offer.subcategory.trim(),
    description: offer.description.trim(),
    price: Number(offer.price) || 0,
    priceUnit: offer.priceUnit.trim(),
    imageUrl: offer.imageUrl.trim() || null,
    providerId,
    suitableFor: cleanStringList(offer.suitableFor),
    bookedDates: cleanStringList(offer.bookedDates),
    highlights: cleanStringList(offer.highlights),
  };
}

export async function saveProviderOffer(
  providerId: string,
  offer: ProviderOfferFormValues,
  photos: Photo[],
  original?: EquipmentServiceRow
): Promise<void> {
  const client = getSupabaseClient();
  const fields = toOfferPayload(providerId, offer);
  if (offer.id != null) {
    if (!original) throw new Error("Angebot nicht gefunden.");
    await clearExpiredUploads(original)
      .catch(error => console.warn("Abgebrochene Uploads konnten nicht entfernt werden.", error));
    return saveGallery(offer.id, fields, gallery(original), photos);
  }

  // The identity column supplies the storage folder. Keep the new offer hidden
  // until its gallery and requested visibility can be committed together.
  const { data, error } = await client.from("EquipmentServices")
    .insert({ ...fields, visible: photos.length ? false : fields.visible }).select("id").single();
  if (error) throw new Error(error.message);
  if (!photos.length) return;
  try {
    await saveGallery(data.id, fields, [], photos);
  } catch (failure) {
    // A lost response may follow a successful commit. Never delete that offer.
    const check = await client.from("EquipmentServiceImages").select("id")
      .eq("equipmentServiceId", data.id).not("sortOrder", "is", null);
    if (check.data?.length) return;
    if (!check.error) {
      await client.from("EquipmentServices").delete().eq("id", data.id)
        .eq("providerId", providerId).eq("visible", false);
    }
    throw failure;
  }
}

export async function deleteProviderOffers(
  providerId: string,
  offers: EquipmentServiceRow[]
): Promise<void> {
  if (!offers.length) return;
  const { data, error } = await getSupabaseClient().from("EquipmentServices")
    .delete().eq("providerId", providerId).in("id", offers.map(offer => offer.id)).select("id");
  if (error) throw new Error(error.message);
  const deleted = new Set(data.map(row => row.id));
  await removeFiles(offers.filter(offer => deleted.has(offer.id)).flatMap(offer => offer.photos ?? []))
    .catch(error => console.warn("Angebotsfotos konnten nicht entfernt werden.", error));
}
