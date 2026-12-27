import { Link } from "@tanstack/react-router";

export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/40 px-6 py-14 text-center">
      {Icon ? (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-secondary/60">
          <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
        </div>
      ) : null}
      <p className="font-heading text-base font-semibold text-foreground">{title}</p>
      {description ? (
        <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">{description}</p>
      ) : null}
      {action ? (
        <Link
          to={action.to}
          className="mt-5 inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:border-primary/60 hover:text-primary"
        >
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}