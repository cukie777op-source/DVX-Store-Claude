export default function PageHeader({ eyebrow, title, description }) {
  return (
    <header className="mx-auto w-full max-w-[1400px] px-4 pb-8 pt-16 sm:px-6 lg:px-8">
      {eyebrow ? (
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">{eyebrow}</p>
      ) : null}
      <h1 className="mt-3 max-w-3xl font-heading text-4xl font-bold leading-tight text-foreground sm:text-5xl">
        {title}
      </h1>
      {description ? (
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">{description}</p>
      ) : null}
      <div className="dvx-hairline mt-8" />
    </header>
  );
}