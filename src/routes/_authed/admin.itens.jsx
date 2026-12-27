import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, EyeOff, History, Package, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import ItemFormDialog from "@/components/admin/ItemFormDialog";
import ReleaseDialog from "@/components/admin/ReleaseDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatDownloads } from "@/components/dvx/AppCard";
import { useCategories, pageOf } from "@/lib/useCatalog";

export const Route = createFileRoute("/_authed/admin/itens")({
  component: AdminItens,
});

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function AdminItens() {
  const queryClient = useQueryClient();
  const { categories } = useCategories();
  const [type, setType] = useState("all");
  const [status, setStatus] = useState("all");
  const [term, setTerm] = useState("");
  const [debounced, setDebounced] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(term.trim()), 350);
    return () => window.clearTimeout(timer);
  }, [term]);

  const { data: items = [], isLoading } = useQuery({
    queryKey: ["dvx", "admin-items", type, status, debounced],
    queryFn: async () => {
      const filter = {};
      if (type !== "all") filter.item_type = type;
      if (status !== "all") filter.status = status;
      if (debounced) {
        const pattern = `(?i)${escapeRegex(debounced)}`;
        filter.$or = [{ title: { $regex: pattern } }, { developer: { $regex: pattern } }];
      }
      return pageOf(
        await base44.entities.AppItem.filter(filter, { sort: "-created_date", limit: 100 })
      );
    },
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["dvx", "admin-items"] });
    queryClient.invalidateQueries({ queryKey: ["dvx", "home"] });
    queryClient.invalidateQueries({ queryKey: ["dvx", "catalog"] });
    queryClient.invalidateQueries({ queryKey: ["dvx", "admin-stats"] });
  };

  const update = useMutation({
    mutationFn: async ({ id, patch }) => base44.entities.AppItem.update(id, patch),
    onSuccess: () => {
      invalidate();
      toast.success("Item atualizado.");
    },
    onError: () => toast.error("Não foi possível atualizar o item."),
  });

  const remove = useMutation({
    mutationFn: async (id) => base44.entities.AppItem.delete(id),
    onSuccess: () => {
      invalidate();
      toast.success("Item excluído.");
    },
    onError: () => toast.error("Não foi possível excluir o item."),
  });

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <Input
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          placeholder="Buscar por nome ou desenvolvedor"
          className="h-10 w-full sm:max-w-xs"
          aria-label="Buscar itens"
        />
        <Select value={type} onValueChange={setType}>
          <SelectTrigger className="h-10 w-36" aria-label="Filtrar por tipo">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os tipos</SelectItem>
            <SelectItem value="app">Aplicativos</SelectItem>
            <SelectItem value="game">Jogos</SelectItem>
          </SelectContent>
        </Select>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="h-10 w-36" aria-label="Filtrar por status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos os status</SelectItem>
            <SelectItem value="published">Publicados</SelectItem>
            <SelectItem value="draft">Rascunhos</SelectItem>
          </SelectContent>
        </Select>

        <ItemFormDialog
          categories={categories}
          trigger={
            <Button className="ml-auto">
              <Plus className="mr-2 h-4 w-4" />
              Novo item
            </Button>
          }
        />
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="dvx-skeleton h-20 rounded-2xl" />
          ))}
        </div>
      ) : items.length ? (
        <ul className="space-y-2">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex flex-wrap items-center gap-3 rounded-2xl border border-border/80 bg-card/60 p-3"
            >
              <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-secondary/50">
                {item.icon_url ? (
                  <img src={item.icon_url} alt="" className="h-full w-full object-contain p-1" />
                ) : (
                  <Package className="h-5 w-5 text-muted-foreground" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate text-sm font-semibold text-foreground">{item.title}</p>
                  <span className="dvx-chip">{item.item_type === "game" ? "Jogo" : "App"}</span>
                  <span
                    className={
                      item.status === "published"
                        ? "rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase text-emerald-400"
                        : "rounded-full bg-secondary px-2 py-0.5 text-[10px] font-semibold uppercase text-muted-foreground"
                    }
                  >
                    {item.status === "published" ? "Publicado" : "Rascunho"}
                  </span>
                  {item.featured ? (
                    <Star className="h-3.5 w-3.5 fill-primary text-primary" aria-label="Destaque" />
                  ) : null}
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  {item.developer || "Sem desenvolvedor"} · v{item.current_version || "—"} ·{" "}
                  {formatDownloads(item.download_count)} downloads ·{" "}
                  {(Number(item.average_rating) || 0).toFixed(1).replace(".", ",")} ★
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <ItemFormDialog
                  item={item}
                  categories={categories}
                  trigger={
                    <Button variant="outline" size="sm">
                      <Pencil className="mr-1.5 h-3.5 w-3.5" />
                      Editar
                    </Button>
                  }
                />
                <ReleaseDialog
                  item={item}
                  trigger={
                    <Button variant="outline" size="sm">
                      <History className="mr-1.5 h-3.5 w-3.5" />
                      Versão
                    </Button>
                  }
                />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    update.mutate({
                      id: item.id,
                      patch: { status: item.status === "published" ? "draft" : "published" },
                    })
                  }
                  aria-label={item.status === "published" ? "Despublicar" : "Publicar"}
                >
                  {item.status === "published" ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => update.mutate({ id: item.id, patch: { featured: !item.featured } })}
                  aria-label={item.featured ? "Remover destaque" : "Destacar"}
                >
                  <Star
                    className={item.featured ? "h-4 w-4 fill-primary text-primary" : "h-4 w-4"}
                  />
                </Button>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" size="sm" aria-label="Excluir item">
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Excluir “{item.title}”?</AlertDialogTitle>
                      <AlertDialogDescription>
                        A ficha sai do catálogo imediatamente. Favoritos e avaliações ligados a ela
                        deixam de aparecer.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                      <AlertDialogAction onClick={() => remove.mutate(item.id)}>
                        Excluir
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 px-6 py-14 text-center">
          <Package className="mx-auto h-5 w-5 text-muted-foreground" aria-hidden="true" />
          <p className="mt-3 font-heading text-base font-semibold text-foreground">
            Nenhum item encontrado
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Crie o primeiro aplicativo ou jogo da loja com o botão “Novo item”.
          </p>
        </div>
      )}
    </div>
  );
}