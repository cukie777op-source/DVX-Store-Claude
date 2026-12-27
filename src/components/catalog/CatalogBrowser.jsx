import { Filter, Loader2, Search, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import AppGrid from "@/components/dvx/AppGrid";
import { useCatalog, useCategories } from "@/lib/useCatalog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const SORT_OPTIONS = [
  { value: "newest", label: "Novidades" },
  { value: "downloads", label: "Mais baixados" },
  { value: "rating", label: "Melhor avaliados" },
  { value: "updated", label: "Atualizados" },
  { value: "alpha", label: "A → Z" },
];

const PAGE_SIZE = 24;

export default function CatalogBrowser({ itemType = "", search = {}, onSearch = () => {}, showTypeFilter = false }) {
  const { categories } = useCategories();
  const [term, setTerm] = useState(search.q || "");
  const [limit, setLimit] = useState(PAGE_SIZE);

  useEffect(() => {
    setTerm(search.q || "");
  }, [search.q]);

  useEffect(() => {
    setLimit(PAGE_SIZE);
  }, [search.q, search.categoria, search.tipo, search.sort]);

  useEffect(() => {
    const current = search.q || "";
    if (term === current) return undefined;
    const timer = window.setTimeout(() => {
      onSearch({ q: term.trim() || undefined });
    }, 380);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [term]);

  const categoryId = useMemo(() => {
    if (!search.categoria) return "";
    const match = categories.find((category) => category.slug === search.categoria);
    return match?.id || "";
  }, [categories, search.categoria]);

  const activeType = itemType || search.tipo || "";
  const { items, isLoading, isError } = useCatalog({
    q: search.q || "",
    categoryId,
    itemType: activeType,
    sort: search.sort || "newest",
    limit,
  });

  const hasFilters = Boolean(search.q || search.categoria || search.tipo);

  return (
    <div>
      <div className="dvx-surface mb-6 flex flex-col gap-3 p-3 sm:p-4">
        <div className="flex items-center gap-2 rounded-xl border border-border bg-background/60 px-3 py-2.5 focus-within:border-primary/60">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <input
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Buscar por nome, descrição, desenvolvedor ou tag"
            aria-label="Buscar no catálogo"
            className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground/80 focus:outline-none"
          />
          {term ? (
            <button
              type="button"
              onClick={() => {
                setTerm("");
                onSearch({ q: undefined });
              }}
              aria-label="Limpar busca"
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Select
            value={search.categoria || "all"}
            onValueChange={(value) => onSearch({ categoria: value === "all" ? undefined : value })}
          >
            <SelectTrigger aria-label="Filtrar por categoria" className="h-10 text-sm">
              <SelectValue placeholder="Categoria" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas as categorias</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.slug}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {showTypeFilter ? (
            <Select
              value={search.tipo || "all"}
              onValueChange={(value) => onSearch({ tipo: value === "all" ? undefined : value })}
            >
              <SelectTrigger aria-label="Filtrar por tipo" className="h-10 text-sm">
                <SelectValue placeholder="Tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tudo</SelectItem>
                <SelectItem value="app">Aplicativos</SelectItem>
                <SelectItem value="game">Jogos</SelectItem>
              </SelectContent>
            </Select>
          ) : (
            <div className="hidden items-center gap-2 rounded-xl border border-border px-3 text-xs text-muted-foreground sm:flex">
              <Filter className="h-3.5 w-3.5" aria-hidden="true" />
              {activeType === "game" ? "Jogos" : activeType === "app" ? "Aplicativos" : "Tudo"}
            </div>
          )}

          <Select
            value={search.sort || "newest"}
            onValueChange={(value) => onSearch({ sort: value === "newest" ? undefined : value })}
          >
            <SelectTrigger aria-label="Ordenar" className="h-10 text-sm">
              <SlidersHorizontal className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
              <SelectValue placeholder="Ordenar" />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="flex items-center justify-between rounded-xl border border-border px-3 text-xs text-muted-foreground">
            <span>{isLoading ? "Carregando" : `${items.length} itens`}</span>
            {hasFilters ? (
              <button
                type="button"
                onClick={() => onSearch({ q: undefined, categoria: undefined, tipo: undefined, sort: undefined })}
                className="font-semibold text-primary hover:underline"
              >
                Limpar
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {isError ? (
        <div className="rounded-2xl border border-destructive/40 bg-destructive/10 px-5 py-4 text-sm text-destructive">
          Não foi possível carregar o catálogo agora. Tente novamente em instantes.
        </div>
      ) : (
        <AppGrid
          items={items}
          isLoading={isLoading && !items.length}
          empty={{
            icon: Search,
            title: "Nenhum item encontrado",
            description: hasFilters
              ? "Ajuste os filtros ou tente outro termo de busca."
              : "Ainda não há itens publicados nesta área da loja.",
          }}
        />
      )}

      {items.length >= limit ? (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => setLimit((value) => value + PAGE_SIZE)}
            className="dvx-btn-ghost"
            disabled={isLoading}
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Carregar mais
          </button>
        </div>
      ) : null}
    </div>
  );
}