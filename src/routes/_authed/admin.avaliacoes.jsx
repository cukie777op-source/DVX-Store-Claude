import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check, EyeOff, MessageSquare, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { StarRating } from "@/components/dvx/StarRating";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { syncItemRating } from "@/lib/server-fns";
import { pageOf } from "@/lib/useCatalog";

export const Route = createFileRoute("/_authed/admin/avaliacoes")({
  component: AdminAvaliacoes,
});

function AdminAvaliacoes() {
  const queryClient = useQueryClient();
  const syncRating = useServerFn(syncItemRating);
  const [status, setStatus] = useState("pending");

  const { data: reviews = [], isLoading } = useQuery({
    queryKey: ["dvx", "admin-reviews", status],
    queryFn: async () => {
      const filter = status === "all" ? {} : { moderation_status: status };
      return pageOf(await base44.entities.Review.filter(filter, { sort: "-created_date", limit: 100 }));
    },
  });

  const { data: items = [] } = useQuery({
    queryKey: ["dvx", "admin-item-titles"],
    queryFn: async () =>
      pageOf(await base44.entities.AppItem.list({ sort: "-created_date", limit: 200 })),
  });

  const titles = new Map(items.map((item) => [item.id, item.title]));

  const moderate = useMutation({
    mutationFn: async ({ review, next }) => {
      await base44.entities.Review.update(review.id, { moderation_status: next });
      await syncRating({ data: { appId: review.app_id } });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dvx", "admin-reviews"] });
      queryClient.invalidateQueries({ queryKey: ["dvx", "reviews"] });
      queryClient.invalidateQueries({ queryKey: ["dvx", "admin-stats"] });
      toast.success("Avaliação atualizada.");
    },
    onError: () => toast.error("Não foi possível moderar a avaliação."),
  });

  const remove = useMutation({
    mutationFn: async (review) => {
      await base44.entities.Review.delete(review.id);
      await syncRating({ data: { appId: review.app_id } });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dvx", "admin-reviews"] });
      queryClient.invalidateQueries({ queryKey: ["dvx", "reviews"] });
      toast.success("Avaliação excluída.");
    },
    onError: () => toast.error("Não foi possível excluir a avaliação."),
  });

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <p className="text-sm text-muted-foreground">
          Aprovar uma avaliação publica o comentário e recalcula a nota do item.
        </p>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="ml-auto h-10 w-44" aria-label="Filtrar avaliações">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="pending">Aguardando</SelectItem>
            <SelectItem value="approved">Aprovadas</SelectItem>
            <SelectItem value="hidden">Ocultas</SelectItem>
            <SelectItem value="all">Todas</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="dvx-skeleton h-24 rounded-2xl" />
          ))}
        </div>
      ) : reviews.length ? (
        <ul className="space-y-2">
          {reviews.map((review) => (
            <li key={review.id} className="rounded-2xl border border-border/80 bg-card/60 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground">
                    {titles.get(review.app_id) || "Item removido"}
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {review.user_name || "Usuário"} ·{" "}
                    {review.created_date
                      ? new Date(review.created_date).toLocaleDateString("pt-BR")
                      : ""}
                  </p>
                  <div className="mt-1.5">
                    <StarRating value={Number(review.rating) || 0} size="sm" />
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => moderate.mutate({ review, next: "approved" })}
                    disabled={review.moderation_status === "approved"}
                  >
                    <Check className="mr-1.5 h-3.5 w-3.5" />
                    Aprovar
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => moderate.mutate({ review, next: "hidden" })}
                    disabled={review.moderation_status === "hidden"}
                  >
                    <EyeOff className="mr-1.5 h-3.5 w-3.5" />
                    Ocultar
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => remove.mutate(review)}
                    aria-label="Excluir avaliação"
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
              {review.comment ? (
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{review.comment}</p>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 px-6 py-14 text-center">
          <MessageSquare className="mx-auto h-5 w-5 text-muted-foreground" aria-hidden="true" />
          <p className="mt-3 font-heading text-base font-semibold text-foreground">
            Nenhuma avaliação nesta lista
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Novas avaliações chegam aqui aguardando aprovação.
          </p>
        </div>
      )}
    </div>
  );
}