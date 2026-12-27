import { Link } from "@tanstack/react-router";
import { Download, Star } from "lucide-react";
import { useRef, useState } from "react";
import { Image } from "@/components/ui/image";
import { useTheme } from "@/components/dvx/ThemeProvider";
import useHoverCapable from "@/lib/useHoverCapable";
import { cn } from "@/lib/utils";

export function formatDownloads(value) {
  const count = Number(value) || 0;
  if (count >= 1000000) return `${(count / 1000000).toFixed(1).replace(".", ",")} mi`;
  if (count >= 1000) return `${(count / 1000).toFixed(1).replace(".", ",")} mil`;
  return String(count);
}

export default function AppCard({ item, compact = false }) {
  const ref = useRef(null);
  const [tilt, setTilt] = useState(null);
  const { reducedEffects } = useTheme();
  const canHover = useHoverCapable();
  const interactive = canHover && !reducedEffects;

  function handleMove(event) {
    if (!interactive || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 7, ry: px * 9 });
  }

  const rating = Number(item.average_rating) || 0;
  const downloads = Number(item.download_count) || 0;

  return (
    <Link
      to="/app/$slug"
      params={{ slug: item.slug }}
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={() => setTilt(null)}
      className="group relative block focus-visible:outline-none"
      style={{ perspective: "900px" }}
    >
      <article
        className={cn(
          "relative overflow-hidden rounded-2xl border border-border/80 bg-card/80 p-3 transition-[transform,border-color,box-shadow] duration-300",
          "group-hover:border-primary/60 group-hover:shadow-[0_26px_60px_-34px_hsl(var(--primary)/0.85)]",
          tilt ? "" : "group-hover:-translate-y-1"
        )}
        style={
          tilt
            ? {
                transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateY(-6px)`,
                transformStyle: "preserve-3d",
              }
            : undefined
        }
      >
        <div
          className={cn(
            "relative flex items-center justify-center overflow-hidden rounded-xl border border-border/60 bg-secondary/40",
            compact ? "aspect-[4/3]" : "aspect-square"
          )}
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-70"
            style={{
              backgroundImage:
                "radial-gradient(circle at 50% 0%, hsl(var(--primary) / 0.16), transparent 65%)",
            }}
          />
          {item.icon_url ? (
            <Image
              src={item.icon_url}
              alt={`Ícone de ${item.title}`}
              fittingType="fit"
              className="relative h-full w-full object-contain p-4"
              loading="lazy"
            />
          ) : (
            <span className="relative font-heading text-2xl font-bold text-muted-foreground/60">
              {(item.title || "?").slice(0, 1).toUpperCase()}
            </span>
          )}
          {item.item_type === "game" ? (
            <span className="absolute left-2 top-2 rounded-md bg-background/80 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">
              Jogo
            </span>
          ) : null}
        </div>

        <div className="px-0.5 pt-3">
          <h3 className="truncate text-sm font-semibold text-foreground" title={item.title}>
            {item.title}
          </h3>
          <div className="mt-1.5 flex items-center gap-2 text-[11px] text-muted-foreground">
            {rating > 0 ? (
              <span className="inline-flex items-center gap-1 text-foreground/90">
                <Star className="h-3 w-3 fill-primary text-primary" aria-hidden="true" />
                {rating.toFixed(1).replace(".", ",")}
              </span>
            ) : (
              <span className="truncate">{item.developer || "Sem avaliações"}</span>
            )}
            {downloads > 0 ? (
              <span className="ml-auto inline-flex shrink-0 items-center gap-1">
                <Download className="h-3 w-3" aria-hidden="true" />
                {formatDownloads(downloads)}
              </span>
            ) : null}
          </div>
        </div>
      </article>
    </Link>
  );
}