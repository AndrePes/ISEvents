import { useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { compressPhoto, photoUrl, type Photo } from "../lib/catalogPhotos";
import { PrivacyLink } from "./PrivacyLink";

function Preview({ photo }: { photo: Photo }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    if (!("variants" in photo)) return;
    const source = URL.createObjectURL(photo.variants.thumbnail);
    setUrl(source);
    return () => URL.revokeObjectURL(source);
  }, [photo]);
  const src = "variants" in photo ? url : photoUrl(photo, "thumbnail");
  return src ? <img src={src} alt="" className="aspect-[4/3] w-full object-cover" /> : null;
}

export function PhotoEditor({ photos, legacyUrl, limit, onChange, busy, onBusy }: {
  photos: Photo[];
  legacyUrl: string;
  limit: number;
  onChange: (photos: Photo[], legacyUrl: string) => void;
  busy: boolean;
  onBusy: (busy: boolean) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const count = photos.length || Number(!!legacyUrl);
  const replace = !!legacyUrl || (limit === 1 && count === 1);
  const available = replace ? limit : limit - count;

  async function add(files: File[]) {
    if (!files.length) return;
    if (files.length > available) {
      setError(`Bitte wählen Sie höchstens ${available} ${available === 1 ? "Foto" : "Fotos"} aus.`);
      return;
    }
    setError("");
    onBusy(true);
    try {
      const next: Photo[] = replace ? [] : [...photos];
      // Decode one file at a time to limit peak memory on mobile.
      for (const file of files) next.push(await compressPhoto(file));
      onChange(next, "");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Das Foto konnte nicht verarbeitet werden.");
    } finally {
      onBusy(false);
    }
  }

  return (
    <fieldset className="min-w-0 md:col-span-2" disabled={busy}>
      <legend className="mb-1 text-sm font-semibold">Katalogfotos
        <span className="ml-2 font-normal text-copy" aria-live="polite">{count} von {limit}</span>
      </legend>
      <p className="mb-3 text-sm text-copy">
        JPG, PNG oder WebP bis 20 MB je Foto. Die Fotos werden vor dem Hochladen komprimiert.
      </p>
      {count > limit && limit > 0 && (
        <p className="mb-2 text-sm text-copy">Bestehende Fotos bleiben erhalten. Für neue Fotos entfernen Sie bitte zuerst Bilder bis unter Ihr Abo-Limit.</p>
      )}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {(legacyUrl ? [null] : photos).map((photo, index) => (
          <div className="relative overflow-hidden rounded-lg border border-line" key={photo?.id ?? "legacy"}>
            {photo ? <Preview photo={photo} /> : (
              <img src={legacyUrl} alt="Bisheriges Titelbild" className="aspect-[4/3] w-full object-cover" />
            )}
            <button type="button" aria-label={`Foto ${index + 1} entfernen`}
              className="absolute right-1 top-1 grid size-10 place-items-center rounded-md bg-white text-red-700 shadow-sm"
              onClick={() => { setError(""); onChange(photos.filter(item => item !== photo), ""); }}>
              <Trash2 size={17} />
            </button>
            {index === 0 ? (
              <div className="grid min-h-11 place-items-center bg-navy text-sm font-bold text-white">Titelbild</div>
            ) : (
              <button type="button" className="min-h-11 w-full text-sm font-semibold text-brand-dark hover:bg-tint"
                aria-label={`Foto ${index + 1} als Titelbild`}
                onClick={() => { if (photo) onChange([photo, ...photos.filter(item => item !== photo)], ""); }}>
                Als Titelbild
              </button>
            )}
          </div>
        ))}
        {available > 0 && (
          <button type="button" onClick={() => input.current?.click()}
            className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-brand-blue bg-tint p-2 text-sm font-semibold text-brand-dark">
            {busy ? <Loader2 className="animate-spin" /> : <ImagePlus />}
            {busy ? "Komprimiere …" : replace ? "Foto ersetzen" : "Foto hinzufügen"}
          </button>
        )}
      </div>
      <input hidden ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple={available > 1}
        onChange={event => {
          const files = Array.from(event.target.files ?? []);
          event.target.value = "";
          void add(files);
        }} />
      {!limit && <p role="alert" className="text-sm">Bitte laden Sie Ihr Abo neu, um Fotos hinzuzufügen.</p>}
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
      <p className="mt-2 text-xs text-copy">Änderungen werden beim Speichern übernommen. Auch bei ausgeblendeten Angeboten sind hochgeladene Fotos über den direkten Link öffentlich abrufbar.</p>
      <PrivacyLink />
    </fieldset>
  );
}
