import { createFileRoute, useNavigate } from "@tanstack/react-router";
import CatalogBrowser from "@/components/catalog/CatalogBrowser";

const asString = (value) => (typeof value === "string" && value ? value : undefined);

export const Route = createFileRoute("/_site/apps")({
  validateSearch: (search) => ({
    q: asString(search.q),
    categoria: asString(search.categoria),
    sort: asString(search.sort),
  }),
  head: () => ({
    meta: [
      { title: "Aplicativos para Windows — DVX Store" },
      {
        name: "description",
        content:
          "Aplicativos e ferramentas para Windows selecionados pela curadoria da DVX Store, com requisitos técnicos e downloads reais.",
      },
      { property: "og:title", content: "Aplicativos para Windows — DVX Store" },
    ],
  }),
  component: AppsPage,
});

function AppsPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });

  function update(patch) {
    navigate({ search: (prev) => ({ ...prev, ...patch }), replace: true });
  }

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 pb-10 pt-10 sm:px-6 lg:px-8">
      <header className="mb-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">Aplicativos</p>
        <h1 className="mt-2 font-heading text-3xl font-bold text-foreground sm:text-4xl">
          Programas para o seu Windows
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Ferramentas de produtividade, desenvolvimento, segurança e utilidades — com versão atual,
          tamanho do pacote e requisitos mínimos declarados.
        </p>
      </header>

      <CatalogBrowser itemType="app" search={search} onSearch={update} />
    </div>
  );
}