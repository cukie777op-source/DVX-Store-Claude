import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

function slugify(value) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "")
    .slice(0, 60);
}

export default function CategoryDialog({ category = null, trigger }) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    slug: "",
    description: "",
    category_type: "both",
    display_order: 0,
    active: true,
  });
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setForm({
      name: category?.name || "",
      slug: category?.slug || "",
      description: category?.description || "",
      category_type: category?.category_type || "both",
      display_order: Number(category?.display_order) || 0,
      active: category?.active !== false,
    });
    setError("");
  }, [open, category]);

  const save = useMutation({
    mutationFn: async () => {
      const payload = {
        ...form,
        slug: slugify(form.slug || form.name),
        display_order: Number(form.display_order) || 0,
      };
      if (category) return base44.entities.Category.update(category.id, payload);
      return base44.entities.Category.create(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dvx", "categories"] });
      queryClient.invalidateQueries({ queryKey: ["dvx", "home"] });
      queryClient.invalidateQueries({ queryKey: ["dvx", "category-counts"] });
      toast.success(category ? "Categoria atualizada." : "Categoria criada.");
      setOpen(false);
    },
    onError: (err) => setError(err?.message || "Não foi possível salvar a categoria."),
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{category ? "Editar categoria" : "Nova categoria"}</DialogTitle>
          <DialogDescription>
            Categorias organizam aplicativos e jogos no catálogo e na home.
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            setError("");
            if (!form.name.trim()) {
              setError("Informe o nome da categoria.");
              return;
            }
            save.mutate();
          }}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="cat-name">Nome *</Label>
              <Input
                id="cat-name"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                className="mt-2"
                maxLength={60}
              />
            </div>
            <div>
              <Label htmlFor="cat-slug">Slug</Label>
              <Input
                id="cat-slug"
                value={form.slug}
                onChange={(event) => setForm({ ...form, slug: event.target.value })}
                placeholder={slugify(form.name)}
                className="mt-2"
                maxLength={60}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="cat-description">Descrição</Label>
            <Textarea
              id="cat-description"
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
              className="mt-2"
              rows={3}
              maxLength={300}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label>Tipo</Label>
              <Select
                value={form.category_type}
                onValueChange={(value) => setForm({ ...form, category_type: value })}
              >
                <SelectTrigger className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="both">Aplicativos e jogos</SelectItem>
                  <SelectItem value="app">Apenas aplicativos</SelectItem>
                  <SelectItem value="game">Apenas jogos</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="cat-order">Ordem de exibição</Label>
              <Input
                id="cat-order"
                type="number"
                value={form.display_order}
                onChange={(event) => setForm({ ...form, display_order: event.target.value })}
                className="mt-2"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-border px-4 py-3">
            <Switch
              id="cat-active"
              checked={form.active}
              onCheckedChange={(value) => setForm({ ...form, active: value })}
            />
            <Label htmlFor="cat-active">Categoria ativa</Label>
          </div>

          {error ? (
            <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          ) : null}

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={save.isPending}>
              {save.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {category ? "Salvar" : "Criar categoria"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}