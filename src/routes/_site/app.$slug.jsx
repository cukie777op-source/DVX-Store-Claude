import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { BadgeCheck, Download, History, MonitorCog, ShieldCheck } from "lucide-react";
import ActionPanel from "@/components/app-detail/ActionPanel";
import Gallery from "@/components/app-detail/Gallery";
import ReviewsSection from "@/components/app-detail/ReviewsSection";
import AppCard from "@/components/dvx/AppCard";
import { StarRating } from "@/components/dvx/StarRating";
import { Image } from "@/components/ui/image";
import { formatDownloads } from "@/components/dvx/AppCard";
import { getItemBySlug } from "@/lib/server-fns";
import { useCategories, useItemExtras, useRelatedItems } from "@/lib/useCatalog";

export const Route = createFileRoute("/_site/app/$slug")({
  loader: async ({ params }) => {
    const item = await getItemBySlug({ data: { slug: params.slug } });
    if (!item) throw notFound();
    return item;
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Item — DVX Store" }] };
    const description = loaderData.short_description || loaderData.description?.slice(0, 155) || "";
    return {
      meta: [
        { title: `${loaderData.title} — DVX Store` },
        { name: "description", content: description },
        { property: "og:title", content: `${loaderData.title} — DVX Store` },
        { property: "og:description", content: description },
        { property: "og:type", content: "article" },
        ...(loaderData.cover_url ? [{ property: "og:image", content: loaderData.cover_url }] : []),
      ],
    };
  },
  component: AppDetailPage,
});

function AppDetailPage() {
  const item = Route.useLoaderData();
  const { categories } = useCategories();
  const { reviews, releases } = useItemExtras(item.id);
  const related = useRelatedItems(item.category_id, item.id);

  const category = categories.find((entry) => entry.id === item.category_id);
  const updated = item.updated_date
    ? new Date(item.updated_date).toLocaleDateString("pt-BR", { timeZone: "UTC" })
    : null;

  return (
    <article className="pb-10">
      <div className="relative h-40 w-full overflow-hidden border-b border-border/60 sm:h-56">
        {item.cover_url ? (
          <Image
            src={item.cover_url}
            alt=""
            fittingType="fill"
            className="h-full w-full object-cover opacity-45"
          />
        ) : (
          <div
            aria-hidden="true"
            className="h-full w-full"
            style={{
              backgroundImage:
                "radial-gradient(ellipse 70% 100% at 20% 0%, hsl(var(--primary) / 0.28), transparent 70%)",
            }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
      </div>

      <div className="mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <nav className="pt-6 text-xs text-muted-foreground" aria-label="Trilha de navegação">
          <Link to="/" className="hover:text-primary">Início</Link>
          <span className="mx-1.5">/</span>
          <Link to="/catalogo" className="hover:text-primary">Catálogo</Link>
          <span className="mx-1.5">/</span>
          <span className="text-foreground">{item.title}</span>
        </nav>

        <header className="-mt-14 flex flex-col gap-5 sm:-mt-16 sm:flex-row sm:items-end">
          <div className="h-28 w-28 shrink-0 overflow-hidden rounded-2xl border border-border bg-card p-2 shadow-[0_24px_60px_-30px_hsl(var(--primary)/0.9)] sm:h-32 sm:w-32">
            {item.icon_url ? (
              <Image
                src={item.icon_url}
                alt={`Ícone de ${item.title}`}
                fittingType="fit"
                className="h-full w-full object-contain"
              />
            ) : (
              <span className="flex h-full w-full items-center justify-center font-heading text-3xl font-bold text-muted-foreground/60">
                {item.title.slice(0, 1)}
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1 pb-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="dvx-chip">{item.item_type === "game" ? "Jogo" : "Aplicativo"}</span>
              {item.publisher_type === "dvx" ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-primary/40 bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary">
                  <BadgeCheck className="h-3 w-3" aria-hidden="true" />
                  DVX Original
                </span>
              ) : null}
              {category ? <span className="dvx-chip">{category.name}</span> : null}
            </div>
            <h1 className="mt-3 font-heading text-3xl font-bold leading-tight text-foreground sm:text-4xl">
              {item.title}
            </h1>
            {item.short_description ? (
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                {item.short_description}
              </p>
            ) : null}
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
              <StarRating
                value={Number(item.average_rating) || 0}
                showValue
                count={Number(item.rating_count) || 0}
              />
              <span className="inline-flex items-center gap-1.5">
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                {formatDownloads(item.download_count)} downloads
              </span>
              {item.current_version ? (
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  v{item.current_version}
                </span>
              ) : null}
              {updated ? <span>Atualizado em {updated}</span> : null}
            </div>
          </div>
        </header>

        <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0 space-y-10">
            <section>
              <h2 className="mb-3 font-heading text-xl font-bold text-foreground">Capturas</h2>
              <Gallery screenshots={item.screenshots || []} title={item.title} />
            </section>

            <section>
              <h2 className="mb-3 font-heading text-xl font-bold text-foreground">Sobre</h2>
              <div className="whitespace-pre-line rounded-2xl border border-border/70 bg-card/50 p-5 text-sm leading-relaxed text-muted-foreground">
                {item.description || "A curadoria ainda não publicou a descrição completa deste item."}
              </div>
            </section>

            <section>
              <h2 className="mb-3 flex items-center gap-2 font-heading text-xl font-bold text-foreground">
                <MonitorCog className="h-5 w-5 text-primary" aria-hidden="true" />
                Requisitos e compatibilidade
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-border/70 bg-card/50 p-5">
                  <p className="text-xs uppercase tracking-widest text-muted-foreground">
                    Sistemas operacionais
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {(item.operating_systems || []).length ? (
                      item.operating_systems.map((os) => (
                        <span key={os} className="dvx-chip">{os}</span>
                      ))
                    ) : (
                      <span className="text-sm text-muted-foreground">Não informado</span>
                    )}
                  </div>
                </div>
                <div className="rounded-2xl border border-border/70 bg-card/50 p-5">
                  <p className="text-xs uppercase tracking-widest text-muted-foreground">
                    Requisitos mínimos
                  </p>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                    {item.minimum_requirements || "Não informado pela curadoria."}
                  </p>
                </div>
              </div>
              {(item.tags || []).length ? (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {item.tags.map((tag) => (
                    <Link
                      key={tag}
                      to="/catalogo"
                      search={{ q: tag }}
                      className="dvx-chip hover:border-primary/60 hover:text-primary"
                    >
                      #{tag}
                    </Link>
                  ))}
                </div>
              ) : null}
            </section>

            <section>
              <h2 className="mb-3 flex items-center gap-2 font-heading text-xl font-bold text-foreground">
                <History className="h-5 w-5 text-primary" aria-hidden="true" />
                Histórico de versões
              </h2>
              {releases.length ? (
                <ol className="space-y-3">
                  {releases.map((release) => (
                    <li key={release.id} className="rounded-2xl border border-border/70 bg-card/50 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-heading text-sm font-semibold text-foreground">
                          v{release.version}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {release.release_date
                            ? new Date(release.release_date).toLocaleDateString("pt-BR", {
                                timeZone: "UTC",
                              })
                            : ""}
                          {release.file_size ? ` · ${release.file_size}` : ""}
                        </p>
                      </div>
                      {release.release_notes ? (
                        <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                          {release.release_notes}
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="rounded-2xl border border-dashed border-border bg-card/40 px-5 py-6 text-sm text-muted-foreground">
                  Ainda não há versões publicadas no histórico.
                </p>
              )}
            </section>

            <ReviewsSection item={item} reviews={reviews} />

            {related.length ? (
              <section>
                <h2 className="mb-3 font-heading text-xl font-bold text-foreground">
                  Relacionados
                </h2>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {related.map((entry) => (
                    <AppCard key={entry.id} item={entry} compact />
                  ))}
                </div>
              </section>
            ) : null}
          </div>

          <ActionPanel item={item} categoryName={category?.name} />
        </div>
      </div>
    </article>
  );
}