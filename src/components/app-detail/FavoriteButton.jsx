import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { pageOf } from "@/lib/useCatalog";
import { cn } from "@/lib/utils";

export default function FavoriteButton({ item, compact = false }) {
  const { user, isAuthenticated, isLoadingAuth, navigateToLogin } = useAuth();
  const queryClient = useQueryClient();

  const favoriteQuery = useQuery({
    queryKey: ["dvx", "favorite", item.id, user?.id],
    enabled: isAuthenticated && Boolean(user?.id),
    queryFn: async () =>
      pageOf(
        await base44.entities.Favorite.filter({ user_id: user.id, app_id: item.id }, { limit: 1 })
      )[0] || null,
  });

  const favorite = favoriteQuery.data || null;

  const toggle = useMutation({
    mutationFn: async () => {
      if (favorite) return base44.entities.Favorite.delete(favorite.id);
      return base44.entities.Favorite.create({ user_id: user.id, app_id: item.id });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dvx", "favorite", item.id] });
      queryClient.invalidateQueries({ queryKey: ["dvx", "favorites"] });
      toast.success(favorite ? "Removido dos favoritos." : "Adicionado aos favoritos.");
    },
    onError: () => toast.error("Não foi possível atualizar seus favoritos."),
  });

  function handleClick() {
    if (isLoadingAuth) return;
    if (!isAuthenticated) {
      navigateToLogin();
      return;
    }
    toggle.mutate();
  }

  const active = Boolean(favorite);

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={toggle.isPending || favoriteQuery.isLoading}
      aria-pressed={active}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition-colors disabled:opacity-60",
        active
          ? "border-primary/60 bg-primary/10 text-primary"
          : "border-border bg-card/60 text-foreground hover:border-primary/60 hover:text-primary",
        compact ? "w-auto" : "w-full"
      )}
    >
      <Heart className={cn("h-4 w-4", active && "fill-primary")} aria-hidden="true" />
      {active ? "Nos favoritos" : "Favoritar"}
    </button>
  );
}