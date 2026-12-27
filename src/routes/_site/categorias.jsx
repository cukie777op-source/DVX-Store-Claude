import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Boxes, Gamepad2, LayoutGrid, Puzzle, Sparkles, Wrench } from "lucide-react";
import EmptyState from "@/components/dvx/EmptyState";
import { useCategories } from "@/lib/useCatalog";
import { base44 } from "@/api/base44Client";

const ICONS = [LayoutGrid, Boxes, Gamepad2, Wrench, Puzzle, Sparkles];

export const Route = createFileRoute("/_site/categorias")({
  head: () => ({
    meta: [
      { title: "Categorias — DVX Store" },
      {
        name: "description",
        content:
          "Todas as categorias da DVX Store: aplicativos, jogos e ferramentas organizados por área.",
      },
      { property: "og:title", content: "Categorias — DVX Store" },
    ],
  }),
  component: CategoriasPage,
});

function CategoriasPage() {
  const { categories, isLoading } = useCategories();

  const counts = useQuery({
    queryKey: ["dvx", "category-counts"],
    queryFn: async () => {
      const result = await base44.entities.AppItem.aggregate({
        query: { status: "published" },
        groupBy: "category_id",
      });
      const map = {};
      (result?.rows || []).forEach((row) => {
        map[row.category_id] = row.count;
      });
      return map;
    },
  });

  const countMap = counts.data || {};

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 pb-10 pt-10 sm:px-6 lg:px-8">
      <header className="mb-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">Categorias</p>
        <h1 className="mt-2 font-heading text-3xl font-bold text-foreground sm:text-4xl">
          Encontre por área
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          As categorias são cadastradas pela curadoria da DVX Store e se aplicam a aplicativos e jogos.
        </p>
      </header>

      {isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="dvx-skeleton h-32 rounded-2xl" />
          ))}
        </div>
      ) : categories.length ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category, index) => {
            const Icon = ICONS[index % ICONS.length];
            const total = countMap[category.id] || 0;
            return (
              <Link
                key={category.id}
                to="/catalogo"
                search={{ categoria: category.slug }}
                className="group rounded-2xl border border-border/80 bg-card/70 p-6 transition-colors hover:border-primary/60"
              >
                <div className="flex items-start justify-between">
                  <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
                  <span className="text-[11px] uppercase tracking-widest text-muted-foreground">
                    {total} {total === 1 ? "item" : "itens"}
                  </span>
                </div>
                <h2 className="mt-5 font-heading text-base font-semibold text-foreground">
                  {category.name}
                </h2>
                {category.description ? (
                  <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                    {category.description}
                  </p>
                ) : null}
              </Link>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={LayoutGrid}
          title="Nenhuma categoria cadastrada"
          description="Crie categorias no painel administrativo para organizar aplicativos e jogos."
          action={{ to: "/catalogo", label: "Ir ao catálogo" }}
        />
      )}
    </div>
  );
}