import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Gamepad2, MonitorDown, Star } from "lucide-react";
import SectionHeader from "@/components/dvx/SectionHeader";

const COLLECTIONS = [
  {
    id: "windows",
    icon: MonitorDown,
    title: "Essenciais para Windows",
    description: "Programas que resolvem o dia a dia do sistema, do terminal à manutenção.",
    to: "/apps",
    search: undefined,
    accent: "from-primary/25",
  },
  {
    id: "games",
    icon: Gamepad2,
    title: "Sessão de jogos",
    description: "Aventura, estratégia, indie e simulação — com requisitos reais de máquina.",
    to: "/jogos",
    search: undefined,
    accent: "from-primary/15",
  },
  {
    id: "top",
    icon: Star,
    title: "Mais bem avaliados",
    description: "O que a comunidade aprovou, ordenado pela média de avaliações verificadas.",
    to: "/catalogo",
    search: { sort: "rating" },
    accent: "from-primary/20",
  },
];

export default function CollectionsSection() {
  return (
    <section className="mx-auto w-full max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8">
      <SectionHeader
        eyebrow="Seleções editoriais"
        title="Coleções especiais"
        description="Recortes prontos do catálogo para quem já sabe o que procura."
      />
      <div className="grid gap-3 md:grid-cols-3">
        {COLLECTIONS.map((collection) => {
          const Icon = collection.icon;
          return (
            <Link
              key={collection.id}
              to={collection.to}
              search={collection.search}
              className="group relative overflow-hidden rounded-2xl border border-border/80 bg-card/70 p-6 transition-colors hover:border-primary/60"
            >
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gradient-to-br ${collection.accent} to-transparent blur-2xl`}
              />
              <Icon className="h-6 w-6 text-primary" aria-hidden="true" />
              <h3 className="mt-6 font-heading text-base font-semibold text-foreground">
                {collection.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {collection.description}
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                Abrir coleção
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}