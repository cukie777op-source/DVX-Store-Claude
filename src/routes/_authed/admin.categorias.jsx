import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Tags, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import CategoryDialog from "@/components/admin/CategoryDialog";
import { Button } from "@/components/ui/button";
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
import { useCategories } from "@/lib/useCatalog";

export const Route = createFileRoute("/_authed/admin/categorias")({
  component: AdminCategorias,
});

function AdminCategorias() {
  const queryClient = useQueryClient();
  const { categories, isLoading } = useCategories();

  const remove = useMutation({
    mutationFn: async (id) => base44.entities.Category.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dvx", "categories"] });
      queryClient.invalidateQueries({ queryKey: ["dvx", "home"] });
      toast.success("Categoria excluída.");
    },
    onError: () => toast.error("Não foi possível excluir a categoria."),
  });

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {categories.length} {categories.length === 1 ? "categoria" : "categorias"} no catálogo
        </p>
        <CategoryDialog
          trigger={
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nova categoria
            </Button>
          }
        />
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="dvx-skeleton h-16 rounded-2xl" />
          ))}
        </div>
      ) : categories.length ? (
        <ul className="space-y-2">
          {categories.map((category) => (
            <li
              key={category.id}
              className="flex flex-wrap items-center gap-3 rounded-2xl border border-border/80 bg-card/60 p-4"
            >
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-foreground">{category.name}</p>
                <p className="text-[11px] text-muted-foreground">
                  /{category.slug} ·{" "}
                  {category.category_type === "game"
                    ? "jogos"
                    : category.category_type === "app"
                      ? "aplicativos"
                      : "apps e jogos"}{" "}
                  · ordem {Number(category.display_order) || 0}
                  {category.active === false ? " · inativa" : ""}
                </p>
                {category.description ? (
                  <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
                    {category.description}
                  </p>
                ) : null}
              </div>

              <div className="flex items-center gap-1.5">
                <CategoryDialog
                  category={category}
                  trigger={
                    <Button variant="outline" size="sm">
                      <Pencil className="mr-1.5 h-3.5 w-3.5" />
                      Editar
                    </Button>
                  }
                />
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" size="sm" aria-label="Excluir categoria">
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Excluir “{category.name}”?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Os itens continuam cadastrados, mas ficam sem categoria até você atribuir
                        outra.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                      <AlertDialogAction onClick={() => remove.mutate(category.id)}>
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
          <Tags className="mx-auto h-5 w-5 text-muted-foreground" aria-hidden="true" />
          <p className="mt-3 font-heading text-base font-semibold text-foreground">
            Nenhuma categoria ainda
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Crie categorias como Aventura, Sobrevivência, Simulação ou Estratégia.
          </p>
        </div>
      )}
    </div>
  );
}