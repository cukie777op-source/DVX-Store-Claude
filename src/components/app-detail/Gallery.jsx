import { Image as ImageIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Image } from "@/components/ui/image";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { GalleryArrow } from "@/components/app-detail/DownloadButton";

export default function Gallery({ screenshots = [], title }) {
  const [index, setIndex] = useState(null);
  const total = screenshots.length;

  useEffect(() => {
    if (index === null) return undefined;
    function onKey(event) {
      if (event.key === "ArrowRight") setIndex((value) => (value + 1) % total);
      if (event.key === "ArrowLeft") setIndex((value) => (value - 1 + total) % total);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, total]);

  if (!total) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/40 px-6 py-12 text-center">
        <ImageIcon className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
        <p className="mt-3 text-sm text-muted-foreground">Nenhuma captura enviada pela curadoria.</p>
      </div>
    );
  }

  return (
    <>
      <div className="flex snap-x gap-3 overflow-x-auto pb-2">
        {screenshots.map((src, position) => (
          <button
            key={`${src}-${position}`}
            type="button"
            onClick={() => setIndex(position)}
            aria-label={`Ampliar captura ${position + 1} de ${total}`}
            className="group relative aspect-video w-64 shrink-0 snap-start overflow-hidden rounded-xl border border-border bg-secondary/50 transition-colors hover:border-primary/60 sm:w-80"
          >
            <Image
              src={src}
              alt={`Captura ${position + 1} de ${title}`}
              fittingType="fill"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              loading="lazy"
            />
          </button>
        ))}
      </div>

      <Dialog open={index !== null} onOpenChange={(open) => !open && setIndex(null)}>
        <DialogContent className="max-h-[92vh] max-w-5xl overflow-hidden border-border bg-background/95 p-3">
          <DialogTitle className="sr-only">Capturas de {title}</DialogTitle>
          {index !== null ? (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-center overflow-hidden rounded-lg bg-black/40">
                <Image
                  src={screenshots[index]}
                  alt={`Captura ${index + 1} de ${title}`}
                  fittingType="fit"
                  className="max-h-[70vh] w-full object-contain"
                />
              </div>
              <div className="flex items-center justify-between px-1">
                <GalleryArrow
                  direction="prev"
                  onClick={() => setIndex((index - 1 + total) % total)}
                />
                <span className="text-xs text-muted-foreground">
                  {index + 1} / {total}
                </span>
                <GalleryArrow direction="next" onClick={() => setIndex((index + 1) % total)} />
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}