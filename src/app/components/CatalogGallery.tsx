import { useState } from "react";
import { Images, ZoomIn } from "lucide-react";
import { photoUrl } from "../lib/catalogPhotos";
import type { SavedPhoto } from "../types";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "./ui/dialog";

export function CatalogGallery({ photos, name, onError }: {
  photos: SavedPhoto[];
  name: string;
  onError: () => void;
}) {
  const [index, setIndex] = useState(0);
  const selected = photos[index] ?? photos[0];
  return (
    <Dialog onOpenChange={() => setIndex(0)}>
      <DialogTrigger asChild>
        <button type="button" className="relative overflow-hidden" aria-label={`Fotos von ${name} ansehen`}>
          <img src={photoUrl(photos[0], "thumbnail")} alt={name} loading="lazy"
            onError={onError} className="aspect-[16/10] w-full object-cover" />
          <span className="absolute bottom-3 right-3 flex items-center gap-1 rounded-md bg-navy/90 px-2.5 py-2 text-sm text-white">
            {photos.length > 1 ? <><Images size={17} /> {photos.length}</> : <ZoomIn size={18} />}
          </span>
        </button>
      </DialogTrigger>
      <DialogContent aria-describedby={undefined} className="max-h-[95dvh] overflow-y-auto p-4 sm:max-w-4xl">
        <DialogTitle className="pr-10 [overflow-wrap:anywhere]">{name}</DialogTitle>
        <img src={photoUrl(selected, "medium")} alt={`${name}, Foto ${index + 1}`}
          srcSet={`${photoUrl(selected, "medium")} 800w, ${photoUrl(selected, "large")} 1600w`}
          sizes="(max-width: 900px) 90vw, 864px" className="max-h-[62dvh] w-full rounded-md bg-surface object-contain" />
        {photos.length > 1 && (
          <div className="flex min-w-0 flex-wrap gap-2">
            {photos.map((photo, i) => (
              <button type="button" key={photo.id} aria-label={`Foto ${i + 1} anzeigen`} aria-pressed={i === index}
                onClick={() => setIndex(i)} className="rounded-md border-2 border-transparent p-0.5 aria-pressed:border-brand-blue">
                <img src={photoUrl(photo, "thumbnail")} alt="" className="size-14 rounded object-cover" />
              </button>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
