import { Link } from "@tanstack/react-router";
import { Boxes, Gamepad2, LayoutGrid, Puzzle, Sparkles, Wrench } from "lucide-react";
import EmptyState from "@/components/dvx/EmptyState";
import SectionHeader from "@/components/dvx/SectionHeader";

const ICONS = [LayoutGrid, Boxes, Gamepad2, Wrench, Puzzle, Sparkles];

export default function CategoryStrip({ categories = [], isLoading = false }) {
  return (
    <section className="mx-auto w-full max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8">
      <SectionHeader
        eyebrow="Navegue por área"
        title="Categorias populares"
        description="Cada categoria reúne fichas técnicas completas, requisitos e histórico de versões."
        action={{ to: "/categorias", label: "Ver todas" }}
      />

      {isLoading ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="dvx-skeleton h-24 rounded-2xl" />
          ))}
        </div>
      ) : categories.length ? (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((category, index) => {
            const Icon = ICONS[index % ICONS.length];
            return (
              <Link
                key={category.id}
                to="/catalogo"
                search={{ categoria: category.slug }}
                className="group flex flex-col justify-between rounded-2xl border border-border/80 bg-card/70 p-4 transition-colors hover:border-primary/60"
              >
                <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
                <div className="mt-6">
                  <p className="truncate text-sm font-semibold text-foreground">{category.name}</p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {typeof category.item_count === "number" ? `${category.item_count} itens` : "Explorar"}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={LayoutGrid}
          title="Nenhuma categoria cadastrada"
          description="As categorias criadas no painel administrativo aparecem aqui automaticamente."
          action={{ to: "/catalogo", label: "Ir ao catálogo" }}
        />
      )}
    </section>
  );
}