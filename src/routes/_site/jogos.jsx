import { createFileRoute, useNavigate } from "@tanstack/react-router";
import CatalogBrowser from "@/components/catalog/CatalogBrowser";

const asString = (value) => (typeof value === "string" && value ? value : undefined);

export const Route = createFileRoute("/_site/jogos")({
  validateSearch: (search) => ({
    q: asString(search.q),
    categoria: asString(search.categoria),
    sort: asString(search.sort),
  }),
  head: () => ({
    meta: [
      { title: "Jogos para Windows — DVX Store" },
      {
        name: "description",
        content:
          "Jogos de aventura, sobrevivência, simulação, estratégia, ação, indie e casual para Windows, com requisitos reais de máquina.",
      },
      { property: "og:title", content: "Jogos para Windows — DVX Store" },
    ],
  }),
  component: JogosPage,
});

function JogosPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });

  function update(patch) {
    navigate({ search: (prev) => ({ ...prev, ...patch }), replace: true });
  }

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 pb-10 pt-10 sm:px-6 lg:px-8">
      <header className="mb-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">Jogos</p>
        <h1 className="mt-2 font-heading text-3xl font-bold text-foreground sm:text-4xl">
          Jogos para jogar hoje
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Aventura, sobrevivência, simulação, estratégia, ação, indie e casual. Cada jogo traz
          capturas, requisitos mínimos e histórico de versões.
        </p>
      </header>

      <CatalogBrowser itemType="game" search={search} onSearch={update} />
    </div>
  );
}