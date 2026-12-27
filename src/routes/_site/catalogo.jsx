import { createFileRoute, useNavigate } from "@tanstack/react-router";
import CatalogBrowser from "@/components/catalog/CatalogBrowser";

const asString = (value) => (typeof value === "string" && value ? value : undefined);

export const Route = createFileRoute("/_site/catalogo")({
  validateSearch: (search) => ({
    q: asString(search.q),
    categoria: asString(search.categoria),
    tipo: asString(search.tipo),
    sort: asString(search.sort),
  }),
  head: () => ({
    meta: [
      { title: "Catálogo — DVX Store" },
      {
        name: "description",
        content:
          "Catálogo completo da DVX Store: aplicativos, jogos e ferramentas para Windows com busca, filtros e fichas técnicas.",
      },
      { property: "og:title", content: "Catálogo — DVX Store" },
    ],
  }),
  component: CatalogoPage,
});

function CatalogoPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });

  function update(patch) {
    navigate({ search: (prev) => ({ ...prev, ...patch }), replace: true });
  }

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 pb-10 pt-10 sm:px-6 lg:px-8">
      <header className="mb-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">Catálogo</p>
        <h1 className="mt-2 font-heading text-3xl font-bold text-foreground sm:text-4xl">
          Tudo o que está na DVX Store
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Busque por nome, descrição, desenvolvedor ou tag. Filtre por categoria, tipo e ordenação —
          cada ficha traz versão, requisitos e histórico de versões.
        </p>
      </header>

      <CatalogBrowser search={search} onSearch={update} showTypeFilter />
    </div>
  );
}