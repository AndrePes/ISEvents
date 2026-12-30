import { getSupabaseClient } from "./supabase";
import type { EquipmentServiceRow, SavedPhoto } from "../types";

const BUCKET = "catalog-images";
const widths = { thumbnail: 400, medium: 800, large: 1600 };
type Size = keyof typeof widths;
const sizes = Object.keys(widths) as Size[];
type Variants = Record<Size, Blob>;
export type Photo = SavedPhoto | { id: string; variants: Variants };

export function gallery(row: EquipmentServiceRow): SavedPhoto[] {
  return (row.photos ?? []).filter((photo): photo is SavedPhoto => photo.sortOrder !== null)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

function filename(path: string, size: Size) {
  return `${path}-${size}.webp`;
}

function storage() {
  return getSupabaseClient().storage.from(BUCKET);
}

export function photoUrl(photo: SavedPhoto, size: Size) {
  return storage().getPublicUrl(filename(photo.storagePath, size)).data.publicUrl;
}

async function encode(canvas: HTMLCanvasElement): Promise<Blob> {
  for (const quality of [0.82, 0.7, 0.55]) {
    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/webp", quality));
    if (blob?.type !== "image/webp") {
      throw new Error("Dieser Browser kann keine WebP-Fotos erstellen. Bitte verwenden Sie einen aktuellen Browser.");
    }
    if (blob.size <= 2 * 1024 * 1024) return blob;
  }
  throw new Error("Das Foto ist auch nach der Komprimierung zu groß. Bitte wählen Sie ein kleineres Foto.");
}

export async function compressPhoto(file: File): Promise<Photo> {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 20 * 1024 * 1024) {
    throw new Error("Bitte wählen Sie JPG, PNG oder WebP mit höchstens 20 MB pro Foto.");
  }
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error("Das Foto lässt sich nicht öffnen. Bitte wählen Sie eine andere Datei.");
  });
  const canvas = document.createElement("canvas");
  try {
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Der Browser konnte das Foto nicht verarbeiten.");
    const variants = {} as Variants;
    for (const size of sizes) {
      const scale = Math.min(1, widths[size] / Math.max(bitmap.width, bitmap.height));
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      context.imageSmoothingQuality = "high";
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      variants[size] = await encode(canvas);
    }
    return { id: crypto.randomUUID(), variants };
  } finally {
    bitmap.close();
    canvas.width = canvas.height = 0;
  }
}

// Storage deletion is separate from the SQL transaction. Never undo a committed
// offer if cleanup fails. Storage RLS protects any still-referenced variants.
export async function removeFiles(photos: Pick<SavedPhoto, "storagePath">[]) {
  const paths = photos.flatMap(photo => sizes.map(size => filename(photo.storagePath, size)));
  for (let i = 0; i < paths.length; i += 100) {
    const { error } = await storage().remove(paths.slice(i, i + 100));
    if (error) throw error;
  }
}

// A closed tab can leave an unfinished upload. Reservations expire after
// one hour. Reclaim stale ones the next time this offer is edited.
export async function clearExpiredUploads(offer: EquipmentServiceRow) {
  const cutoff = Date.now() - 2 * 60 * 60 * 1000;
  const ids = (offer.photos ?? []).filter(photo =>
    "created_at" in photo && photo.sortOrder === null && Date.parse(photo.created_at) < cutoff
  ).map(photo => photo.id);
  if (!ids.length) return;
  const result = await getSupabaseClient().from("EquipmentServiceImages").delete()
    .in("id", ids).is("sortOrder", null).select("storagePath");
  if (result.error) throw result.error;
  await removeFiles(result.data);
}

export async function saveGallery(
  offerId: string | number, fields: object, previous: SavedPhoto[], photos: Photo[]
) {
  const client = getSupabaseClient();
  const staged: Pick<SavedPhoto, "id" | "storagePath">[] = [];
  const ids: string[] = [];
  try {
    for (const photo of photos) {
      if (!("variants" in photo)) {
        ids.push(photo.id);
        continue;
      }
      const { data, error } = await client.from("EquipmentServiceImages")
        .insert({ equipmentServiceId: offerId }).select("id, storagePath").single();
      if (error) throw new Error(error.message);
      staged.push(data);
      ids.push(data.id);
      // Wait for all writes before cleanup, even if a single size fails.
      const uploads = await Promise.allSettled(sizes.map(size =>
        storage().upload(filename(data.storagePath, size), photo.variants[size], {
          contentType: "image/webp", cacheControl: "31536000", upsert: false,
        })
      ));
      if (uploads.some(upload => upload.status === "rejected" || upload.value.error)) {
        throw new Error("Foto konnte nicht hochgeladen werden. Bitte versuchen Sie es erneut.");
      }
    }
    const { error } = await client.rpc("save_catalog_offer", {
      offer_id: offerId, fields, previous_ids: previous.map(photo => photo.id), photo_ids: ids,
    });
    if (error) throw new Error(error.message);
  } catch (error) {
    if (staged.length) {
      try {
        const result = await client.from("EquipmentServiceImages").delete()
          .in("id", staged.map(photo => photo.id)).is("sortOrder", null).select("storagePath");
        if (result.error) throw result.error;
        await removeFiles(result.data);
      } catch (cleanupError) {
        console.warn("Upload konnte nicht vollständig bereinigt werden.", cleanupError);
      }
    }
    throw error;
  }
  await removeFiles(previous.filter(photo => !ids.includes(photo.id)))
    .catch(error => console.warn("Alte Fotos konnten nicht entfernt werden.", error));
}
