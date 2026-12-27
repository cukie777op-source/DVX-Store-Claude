import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Heart } from "lucide-react";
import { base44 } from "@/api/base44Client";
import AppGrid from "@/components/dvx/AppGrid";
import EmptyState from "@/components/dvx/EmptyState";
import { pageOf } from "@/lib/useCatalog";

export const Route = createFileRoute("/_authed/favoritos")({
  head: () => ({
    meta: [
      { title: "Meus favoritos — DVX Store" },
      { name: "description", content: "Itens que você salvou na DVX Store." },
    ],
  }),
  component: FavoritosPage,
});

function FavoritosPage() {
  const { user } = Route.useRouteContext();

  const favorites = useQuery({
    queryKey: ["dvx", "favorites", user?.id],
    enabled: Boolean(user?.id),
    queryFn: async () => {
      const rows = pageOf(
        await base44.entities.Favorite.filter(
          { user_id: user.id },
          { sort: "-created_date", limit: 100 }
        )
      );
      if (!rows.length) return [];
      const ids = rows.map((row) => row.app_id);
      return pageOf(await base44.entities.AppItem.filter({ id: { $in: ids } }, { limit: 100 }));
    },
  });

  const items = favorites.data || [];

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 pb-10 pt-10 sm:px-6 lg:px-8">
      <header className="mb-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">Sua lista</p>
        <h1 className="mt-2 font-heading text-3xl font-bold text-foreground sm:text-4xl">
          Meus favoritos
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Itens que você salvou para instalar depois. A lista é privada e fica ligada à sua conta.
        </p>
      </header>

      {favorites.isError ? (
        <div className="rounded-2xl border border-destructive/40 bg-destructive/10 px-5 py-4 text-sm text-destructive">
          Não foi possível carregar seus favoritos agora.
        </div>
      ) : (
        <AppGrid
          items={items}
          isLoading={favorites.isLoading}
          empty={{
            icon: Heart,
            title: "Sua lista está vazia",
            description:
              "Abra qualquer item do catálogo e toque em “Favoritar” para guardá-lo aqui.",
          }}
        />
      )}

      {!favorites.isLoading && items.length ? (
        <p className="mt-6 text-sm text-muted-foreground">
          {items.length} {items.length === 1 ? "item salvo" : "itens salvos"} ·{" "}
          <Link to="/catalogo" className="font-semibold text-primary hover:underline">
            continuar explorando
          </Link>
        </p>
      ) : null}
    </div>
  );
}