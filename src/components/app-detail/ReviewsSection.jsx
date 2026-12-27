import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, MessageSquare, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { StarInput, StarRating } from "@/components/dvx/StarRating";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/lib/AuthContext";
import { deleteReview, submitReview } from "@/lib/server-fns";
import { pageOf } from "@/lib/useCatalog";

function formatDate(value) {
  if (!value) return "";
  try {
    return new Date(value).toLocaleDateString("pt-BR", { timeZone: "UTC" });
  } catch {
    return "";
  }
}

export default function ReviewsSection({ item, reviews = [] }) {
  const { user, isAuthenticated, isLoadingAuth, navigateToLogin } = useAuth();
  const queryClient = useQueryClient();
  const submit = useServerFn(submitReview);
  const remove = useServerFn(deleteReview);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const mine = useQuery({
    queryKey: ["dvx", "my-review", item.id, user?.id],
    enabled: isAuthenticated && Boolean(user?.id),
    queryFn: async () =>
      pageOf(await base44.entities.Review.filter({ app_id: item.id, user_id: user.id }, { limit: 1 }))[0] ||
      null,
  });

  const myReview = mine.data || null;

  useEffect(() => {
    if (myReview) {
      setRating(myReview.rating || 5);
      setComment(myReview.comment || "");
    }
  }, [myReview?.id]);

  const submitMutation = useMutation({
    mutationFn: async () => submit({ data: { appId: item.id, rating, comment: comment.trim() } }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dvx", "my-review", item.id] });
      queryClient.invalidateQueries({ queryKey: ["dvx", "reviews", item.id] });
      queryClient.invalidateQueries({ queryKey: ["dvx", "item", item.slug] });
      toast.success("Avaliação enviada para moderação.");
    },
    onError: () => toast.error("Não foi possível enviar sua avaliação."),
  });

  const removeMutation = useMutation({
    mutationFn: async () => remove({ data: { reviewId: myReview.id } }),
    onSuccess: () => {
      setComment("");
      setRating(5);
      queryClient.invalidateQueries({ queryKey: ["dvx", "my-review", item.id] });
      queryClient.invalidateQueries({ queryKey: ["dvx", "reviews", item.id] });
      toast.success("Avaliação removida.");
    },
    onError: () => toast.error("Não foi possível remover sua avaliação."),
  });

  return (
    <section id="avaliacoes" className="scroll-mt-24">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl font-bold text-foreground">Avaliações</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Só avaliações aprovadas pela moderação entram na média.
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-border bg-card/60 px-4 py-2">
          <span className="font-heading text-2xl font-bold text-foreground">
            {(Number(item.average_rating) || 0).toFixed(1).replace(".", ",")}
          </span>
          <div>
            <StarRating value={Number(item.average_rating) || 0} />
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              {Number(item.rating_count) || 0}{" "}
              {Number(item.rating_count) === 1 ? "avaliação" : "avaliações"}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-border/80 bg-card/60 p-5">
        {isLoadingAuth ? (
          <div className="dvx-skeleton h-24 rounded-xl" />
        ) : isAuthenticated ? (
          <form
            className="space-y-3"
            onSubmit={(event) => {
              event.preventDefault();
              submitMutation.mutate();
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-foreground">
                  {myReview ? "Sua avaliação" : "Avaliar este item"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {myReview
                    ? myReview.moderation_status === "approved"
                      ? "Publicada."
                      : "Em análise pela moderação."
                    : "Sua nota ajuda outras pessoas a escolherem."}
                </p>
              </div>
              <StarInput value={rating} onChange={setRating} disabled={submitMutation.isPending} />
            </div>

            <Textarea
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              maxLength={2000}
              rows={3}
              placeholder="O que você achou? Conte sobre instalação, desempenho, estabilidade..."
            />

            <div className="flex flex-wrap items-center gap-2">
              <Button type="submit" disabled={submitMutation.isPending}>
                {submitMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                {myReview ? "Atualizar avaliação" : "Enviar avaliação"}
              </Button>
              {myReview ? (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => removeMutation.mutate()}
                  disabled={removeMutation.isPending}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Remover
                </Button>
              ) : null}
            </div>
          </form>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              Entre na sua conta para avaliar este item.
            </p>
            <Button type="button" onClick={() => navigateToLogin()}>
              Entrar para avaliar
            </Button>
          </div>
        )}
      </div>

      <div className="mt-5 space-y-3">
        {reviews.length ? (
          reviews.map((review) => (
            <article key={review.id} className="rounded-2xl border border-border/70 bg-card/50 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
                    {(review.user_name || "DV").slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {review.user_name || "Usuário DVX"}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {formatDate(review.created_date)}
                    </p>
                  </div>
                </div>
                <StarRating value={Number(review.rating) || 0} />
              </div>
              {review.comment ? (
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                  {review.comment}
                </p>
              ) : null}
            </article>
          ))
        ) : (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-card/40 px-6 py-10 text-center">
            <MessageSquare className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
            <p className="mt-3 text-sm font-medium text-foreground">Nenhuma avaliação publicada</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Seja a primeira pessoa a avaliar este item.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}