import PageHeader from "@/components/dvx/PageHeader";

export default function LegalDocument({ eyebrow, title, updated, intro, sections = [] }) {
  return (
    <div>
      <PageHeader eyebrow={eyebrow} title={title} description={intro} />

      <div className="mx-auto w-full max-w-[1400px] px-4 pb-14 sm:px-6 lg:px-8">
        <p className="text-xs text-muted-foreground">Última atualização: {updated}</p>

        <div className="mt-6 grid gap-6 lg:grid-cols-[240px_1fr]">
          <nav aria-label="Seções do documento" className="hidden lg:block">
            <ul className="sticky top-28 space-y-2 border-l border-border pl-4">
              {sections.map((section, index) => (
                <li key={section.heading}>
                  <a
                    href={`#secao-${index + 1}`}
                    className="text-xs leading-relaxed text-muted-foreground transition-colors hover:text-primary"
                  >
                    {section.heading}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="max-w-3xl space-y-8">
            {sections.map((section, index) => (
              <section key={section.heading} id={`secao-${index + 1}`} className="scroll-mt-28">
                <h2 className="font-heading text-lg font-semibold text-foreground">
                  {section.heading}
                </h2>
                {section.paragraphs?.map((paragraph) => (
                  <p
                    key={paragraph.slice(0, 40)}
                    className="mt-2.5 text-sm leading-relaxed text-muted-foreground"
                  >
                    {paragraph}
                  </p>
                ))}
                {section.list?.length ? (
                  <ul className="mt-3 space-y-2">
                    {section.list.map((entry) => (
                      <li
                        key={entry.slice(0, 40)}
                        className="flex gap-2.5 text-sm leading-relaxed text-muted-foreground"
                      >
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-primary" />
                        {entry}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}