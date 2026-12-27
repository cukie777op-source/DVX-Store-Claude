import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function StarRating({ value = 0, size = "sm", showValue = false, count = 0 }) {
  const dimension = size === "lg" ? "h-5 w-5" : size === "md" ? "h-4 w-4" : "h-3.5 w-3.5";
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="inline-flex items-center gap-0.5" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={cn(
              dimension,
              value >= star - 0.25 ? "fill-primary text-primary" : "text-muted-foreground/40"
            )}
          />
        ))}
      </span>
      {showValue ? (
        <span className="text-sm font-semibold text-foreground">
          {Number(value || 0).toFixed(1).replace(".", ",")}
        </span>
      ) : null}
      {count ? <span className="text-xs text-muted-foreground">({count})</span> : null}
      <span className="sr-only">{`Nota ${Number(value || 0).toFixed(1)} de 5`}</span>
    </span>
  );
}

export function StarInput({ value, onChange, disabled = false }) {
  return (
    <div className="flex items-center gap-1" role="radiogroup" aria-label="Sua nota">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          role="radio"
          aria-checked={value === star}
          aria-label={`${star} ${star === 1 ? "estrela" : "estrelas"}`}
          disabled={disabled}
          onClick={() => onChange(star)}
          className="rounded-md p-0.5 transition-transform hover:scale-110 disabled:opacity-50"
        >
          <Star
            className={cn(
              "h-6 w-6",
              value >= star ? "fill-primary text-primary" : "text-muted-foreground/40"
            )}
          />
        </button>
      ))}
    </div>
  );
}

export default StarRating;