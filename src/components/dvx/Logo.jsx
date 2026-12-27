import { cn } from "@/lib/utils";

export default function Logo({ size = 36, withText = true, className }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="dvx-mark-gradient" x1="2" y1="2" x2="38" y2="38" gradientUnits="userSpaceOnUse">
            <stop stopColor="hsl(var(--primary))" />
            <stop offset="1" stopColor="hsl(var(--brand-2))" />
          </linearGradient>
        </defs>
        <rect
          x="1"
          y="1"
          width="38"
          height="38"
          rx="11"
          fill="url(#dvx-mark-gradient)"
          fillOpacity="0.14"
          stroke="url(#dvx-mark-gradient)"
          strokeWidth="1.3"
        />
        <path
          d="M13 10.8h6.9c5.9 0 9.6 3.7 9.6 9.2s-3.7 9.2-9.6 9.2H13z"
          stroke="url(#dvx-mark-gradient)"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path d="M20.4 15.4 16.6 24.6" stroke="url(#dvx-mark-gradient)" strokeWidth="2.3" strokeLinecap="round" />
      </svg>
      {withText ? (
        <span className="font-heading text-lg font-bold leading-none tracking-tight">
          DVX<span className="font-medium text-muted-foreground"> Store</span>
        </span>
      ) : null}
    </span>
  );
}