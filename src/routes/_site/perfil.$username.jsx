import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, Download, Heart, Lock, Pencil, Star, UserX } from "lucide-react";
import { base44 } from "@/api/base44Client";
import AppGrid from "@/components/dvx/AppGrid";
import EmptyState from "@/components/dvx/EmptyState";
import ProfileBanner from "@/components/profile/ProfileBanner";
import ProfileEditDialog from "@/components/profile/ProfileEditDialog";
import { StarRating } from "@/components/dvx/StarRating";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/AuthContext";
import { getPublicProfile } from "@/lib/server-fns";
import { pageOf } from "@/lib/useCatalog";

export const Route = createFileRoute("/_site/perfil/$username")({
  loader: async ({ params }) => getPublicProfile({ data: { handle: params.username } }),
  head: ({ loaderData }) => {
    const name = loaderData?.profile?.display_name || loaderData?.profile?.username;
    return {
      meta: [
        { title: name ? `${name} — perfil na DVX Store` : "Perfil — DVX Store" },
        {
          name: "description",
          content: name
            ? `Perfil de ${name} na DVX Store: favoritos, avaliações e histórico.`
            : "Perfil de usuário da DVX Store.",
        },
        { property: "og:title", content: name ? `${name} — DVX Store` : "Perfil — DVX Store" },
      ],
    };
  },
  component: ProfilePage,
});

function formatDate(value) {
  if (!value) return "";
  try {
    return new Date(value).toLocaleDateString("pt-BR", { timeZone: "UTC" });
  } catch {
    return "";
  }
}

function ProfilePage() {
  const data = Route.useLoaderData();
  const profile = data?.profile || null;
  const { user, isAuthenticated } = useAuth();
  const isOwner = Boolean(profile && user?.id === profile.id);
  const isAdmin = user?.role === "admin";
  const canSeePrivate = isOwner || isAdmin;

  const favorites = useQuery({
    queryKey: ["dvx", "favorites", profile?.id],
    enabled: Boolean(profile?.id && canSeePrivate),
    queryFn: async () => {
      const rows = pageOf(
        await base44.entities.Favorite.filter(
          { user_id: profile.id },
          { sort: "-created_date", limit: 60 }
        )
      );
      if (!rows.length) return [];
      const ids = rows.map((row) => row.app_id);
      return pageOf(await base44.entities.AppItem.filter({ id: { $in: ids } }, { limit: 60 }));
    },
  });

  const downloads = useQuery({
    queryKey: ["dvx", "downloads", profile?.id],
    enabled: Boolean(profile?.id && canSeePrivate),
    queryFn: async () =>
      pageOf(
        await base44.entities.DownloadEvent.filter(
          { user_id: profile.id },
          { sort: "-downloaded_at", limit: 20 }
        )
      ),
  });

  const reviews = useQuery({
    queryKey: ["dvx", "user-reviews", profile?.id],
    enabled: Boolean(profile?.id),
    queryFn: async () => {
      const rows = pageOf(
        await base44.entities.Review.filter(
          { user_id: profile.id },
          { sort: "-created_date", limit: 20 }
        )
      );
      if (!rows.length) return [];
      const ids = [...new Set(rows.map((row) => row.app_id))];
      const items = pageOf(await base44.entities.AppItem.filter({ id: { $in: ids } }, { limit: 60 }));
      const map = {};
      items.forEach((item) => {
        map[item.id] = item;
      });
      return rows.map((row) => ({ ...row, item: map[row.app_id] || null }));
    },
  });

  if (!profile) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-20 sm:px-6">
        <EmptyState
          icon={data?.private ? Lock : UserX}
          title={data?.private ? "Este perfil é privado" : "Perfil não encontrado"}
          description={
            data?.private
              ? "O dono deste perfil escolheu manter os dados visíveis apenas para si."
              : "Não encontramos nenhuma conta com este nome de usuário na DVX Store."
          }
          action={{ to: "/catalogo", label: "Ir ao catálogo" }}
        />
      </div>
    );
  }

  const displayName = profile.display_name || profile.full_name || profile.username || "Usuário DVX";
  const favoriteItems = favorites.data || [];

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 pb-10 pt-6 sm:px-6 lg:px-8">
      <ProfileBanner url={profile.banner_url}>
        <div className="absolute inset-x-0 bottom-0 flex flex-col gap-4 p-4 sm:flex-row sm:items-end sm:p-6">
          <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-border bg-card sm:h-24 sm:w-24">
            {profile.avatar_url ? (
              <img src={profile.avatar_url} alt="" className="h-full w-full object-cover" />
            ) : (
              <span className="flex h-full w-full items-center justify-center font-heading text-2xl font-bold text-primary">
                {displayName.slice(0, 2).toUpperCase()}
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="font-heading text-2xl font-bold text-foreground sm:text-3xl">
              {displayName}
            </h1>
            <p className="text-sm text-muted-foreground">
              @{profile.username || profile.id.slice(0, 8)}
              {isAdmin ? <span className="ml-2 text-primary">· admin</span> : null}
            </p>
          </div>
          {isOwner ? (
            <ProfileEditDialog
              profile={profile}
              trigger={
                <Button variant="outline" size="sm" className="shrink-0">
                  <Pencil className="mr-2 h-4 w-4" />
                  Editar perfil
                </Button>
              }
            />
          ) : null}
        </div>
      </ProfileBanner>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0 space-y-8">
          <section>
            <h2 className="mb-3 font-heading text-lg font-bold text-foreground">Favoritos</h2>
            {!canSeePrivate ? (
              <div className="rounded-2xl border border-border/70 bg-card/50 px-5 py-6 text-sm text-muted-foreground">
                Os favoritos de {displayName} são privados.
              </div>
            ) : favorites.isLoading ? (
              <div className="dvx-skeleton h-40 rounded-2xl" />
            ) : (
              <AppGrid
                items={favoriteItems}
                empty={{
                  icon: Heart,
                  title: "Nenhum favorito ainda",
                  description: isOwner
                    ? "Toque no coração em qualquer item do catálogo para salvá-lo aqui."
                    : "Esta pessoa ainda não salvou nenhum item.",
                  action: isOwner ? { to: "/catalogo", label: "Explorar catálogo" } : undefined,
                }}
              />
            )}
          </section>

          <section>
            <h2 className="mb-3 font-heading text-lg font-bold text-foreground">
              Avaliações publicadas
            </h2>
            {reviews.isLoading ? (
              <div className="dvx-skeleton h-24 rounded-2xl" />
            ) : (reviews.data || []).length ? (
              <div className="space-y-3">
                {(reviews.data || []).map((review) => (
                  <article key={review.id} className="rounded-2xl border border-border/70 bg-card/50 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {review.item ? (
                        <Link
                          to="/app/$slug"
                          params={{ slug: review.item.slug }}
                          className="text-sm font-semibold text-foreground hover:text-primary"
                        >
                          {review.item.title}
                        </Link>
                      ) : (
                        <span className="text-sm text-muted-foreground">Item removido</span>
                      )}
                      <StarRating value={Number(review.rating) || 0} />
                    </div>
                    {review.comment ? (
                      <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                        {review.comment}
                      </p>
                    ) : null}
                    <p className="mt-2 text-[11px] text-muted-foreground">
                      {formatDate(review.created_date)}
                      {review.moderation_status !== "approved" ? " · em moderação" : ""}
                    </p>
                  </article>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-border bg-card/40 px-5 py-8 text-center text-sm text-muted-foreground">
                Nenhuma avaliação publicada.
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-4">
          <div className="dvx-surface p-5">
            <p className="text-xs uppercase tracking-widest text-muted-foreground">Sobre</p>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
              {profile.bio || "Este perfil ainda não tem biografia."}
            </p>
            <div className="mt-4 flex items-center gap-2 border-t border-border/60 pt-3 text-xs text-muted-foreground">
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              Na DVX desde {formatDate(profile.created_date) || "—"}
            </div>
          </div>

          <div className="dvx-surface p-5">
            <p className="text-xs uppercase tracking-widest text-muted-foreground">Números</p>
            <dl className="mt-3 space-y-2.5 text-sm">
              <div className="flex items-center justify-between">
                <dt className="inline-flex items-center gap-2 text-muted-foreground">
                  <Heart className="h-3.5 w-3.5" aria-hidden="true" /> Favoritos
                </dt>
                <dd className="font-semibold text-foreground">
                  {canSeePrivate ? favoriteItems.length : "—"}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="inline-flex items-center gap-2 text-muted-foreground">
                  <Download className="h-3.5 w-3.5" aria-hidden="true" /> Downloads
                </dt>
                <dd className="font-semibold text-foreground">
                  {canSeePrivate ? (downloads.data || []).length : "—"}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="inline-flex items-center gap-2 text-muted-foreground">
                  <Star className="h-3.5 w-3.5" aria-hidden="true" /> Avaliações
                </dt>
                <dd className="font-semibold text-foreground">{(reviews.data || []).length}</dd>
              </div>
            </dl>
          </div>

          {canSeePrivate ? (
            <div className="dvx-surface p-5">
              <p className="text-xs uppercase tracking-widest text-muted-foreground">
                Últimos downloads
              </p>
              {downloads.isLoading ? (
                <div className="dvx-skeleton mt-3 h-16 rounded-lg" />
              ) : (downloads.data || []).length ? (
                <ul className="mt-3 space-y-2 text-sm">
                  {(downloads.data || []).slice(0, 8).map((event) => (
                    <li key={event.id} className="flex items-center justify-between gap-2">
                      <span className="truncate text-foreground">{event.app_title || "Item"}</span>
                      <span className="shrink-0 text-[11px] text-muted-foreground">
                        {formatDate(event.downloaded_at)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-muted-foreground">Nenhum download registrado.</p>
              )}
            </div>
          ) : null}

          {!isAuthenticated ? (
            <div className="rounded-2xl border border-border/70 bg-card/50 p-5 text-sm text-muted-foreground">
              Entre na sua conta para favoritar itens e manter seu histórico.
            </div>
          ) : null}
        </aside>
      </div>
    </div>
  );
}