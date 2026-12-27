import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import {
  FileUploadField,
  ImageUploadField,
  MultiImageField,
} from "@/components/admin/UploadField";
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
    .slice(0, 80);
}

const EMPTY = {
  title: "",
  slug: "",
  short_description: "",
  description: "",
  icon_url: "",
  cover_url: "",
  screenshots: [],
  item_type: "app",
  category_id: "",
  developer: "",
  publisher_type: "third_party",
  current_version: "",
  operating_systems: [],
  minimum_requirements: "",
  compatibility: "",
  tags: [],
  download_url: "",
  file_url: "",
  file_size: "",
  featured: false,
  status: "draft",
};

export default function ItemFormDialog({ item = null, categories = [], trigger }) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [osText, setOsText] = useState("");
  const [tagsText, setTagsText] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    const next = item ? { ...EMPTY, ...item } : EMPTY;
    setForm(next);
    setOsText((next.operating_systems || []).join(", "));
    setTagsText((next.tags || []).join(", "));
    setError("");
  }, [open, item]);

  function update(patch) {
    setForm((previous) => ({ ...previous, ...patch }));
  }

  const save = useMutation({
    mutationFn: async () => {
      const payload = {
        ...form,
        slug: slugify(form.slug || form.title),
        operating_systems: osText.split(",").map((value) => value.trim()).filter(Boolean),
        tags: tagsText.split(",").map((value) => value.trim()).filter(Boolean),
        download_count: Number(item?.download_count) || 0,
        average_rating: Number(item?.average_rating) || 0,
        rating_count: Number(item?.rating_count) || 0,
      };
      if (item) return base44.entities.AppItem.update(item.id, payload);
      return base44.entities.AppItem.create(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dvx", "admin-items"] });
      queryClient.invalidateQueries({ queryKey: ["dvx", "home"] });
      queryClient.invalidateQueries({ queryKey: ["dvx", "catalog"] });
      toast.success(item ? "Item atualizado." : "Item criado.");
      setOpen(false);
    },
    onError: (err) => setError(err?.message || "Não foi possível salvar o item."),
  });

  function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (!form.title.trim()) {
      setError("Informe o nome do item.");
      return;
    }
    save.mutate();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{item ? "Editar item" : "Novo item"}</DialogTitle>
          <DialogDescription>
            Arquivos e imagens são enviados para o armazenamento da plataforma e ficam acessíveis
            publicamente por link.
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-6" onSubmit={handleSubmit}>
          <section className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="item-title">Nome *</Label>
                <Input
                  id="item-title"
                  value={form.title}
                  onChange={(event) => update({ title: event.target.value })}
                  className="mt-2"
                  maxLength={120}
                />
              </div>
              <div>
                <Label htmlFor="item-slug">Endereço (slug)</Label>
                <Input
                  id="item-slug"
                  value={form.slug}
                  onChange={(event) => update({ slug: event.target.value })}
                  placeholder={slugify(form.title) || "meu-app"}
                  className="mt-2"
                  maxLength={90}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="item-short">Descrição curta</Label>
              <Input
                id="item-short"
                value={form.short_description}
                onChange={(event) => update({ short_description: event.target.value })}
                className="mt-2"
                maxLength={200}
              />
            </div>

            <div>
              <Label htmlFor="item-description">Descrição completa</Label>
              <Textarea
                id="item-description"
                value={form.description}
                onChange={(event) => update({ description: event.target.value })}
                className="mt-2"
                rows={5}
                maxLength={6000}
              />
            </div>
          </section>

          <section className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label>Tipo</Label>
              <Select value={form.item_type} onValueChange={(value) => update({ item_type: value })}>
                <SelectTrigger className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="app">Aplicativo</SelectItem>
                  <SelectItem value="game">Jogo</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Categoria</Label>
              <Select
                value={form.category_id || "none"}
                onValueChange={(value) => update({ category_id: value === "none" ? "" : value })}
              >
                <SelectTrigger className="mt-2">
                  <SelectValue placeholder="Sem categoria" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Sem categoria</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="item-developer">Desenvolvedor</Label>
              <Input
                id="item-developer"
                value={form.developer}
                onChange={(event) => update({ developer: event.target.value })}
                className="mt-2"
                maxLength={80}
              />
            </div>
            <div>
              <Label>Publicado por</Label>
              <Select
                value={form.publisher_type}
                onValueChange={(value) => update({ publisher_type: value })}
              >
                <SelectTrigger className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="dvx">DVX</SelectItem>
                  <SelectItem value="third_party">Outro desenvolvedor</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="item-version">Versão atual</Label>
              <Input
                id="item-version"
                value={form.current_version}
                onChange={(event) => update({ current_version: event.target.value })}
                placeholder="1.0.0"
                className="mt-2"
                maxLength={30}
              />
            </div>
            <div>
              <Label htmlFor="item-size">Tamanho do arquivo</Label>
              <Input
                id="item-size"
                value={form.file_size}
                onChange={(event) => update({ file_size: event.target.value })}
                placeholder="128 MB"
                className="mt-2"
                maxLength={30}
              />
            </div>
            <div>
              <Label htmlFor="item-os">Sistemas operacionais</Label>
              <Input
                id="item-os"
                value={osText}
                onChange={(event) => setOsText(event.target.value)}
                placeholder="Windows 10, Windows 11"
                className="mt-2"
              />
            </div>
            <div>
              <Label htmlFor="item-compat">Compatibilidade</Label>
              <Input
                id="item-compat"
                value={form.compatibility}
                onChange={(event) => update({ compatibility: event.target.value })}
                placeholder="x64 / ARM64"
                className="mt-2"
                maxLength={80}
              />
            </div>
          </section>

          <div>
            <Label htmlFor="item-requirements">Requisitos mínimos</Label>
            <Textarea
              id="item-requirements"
              value={form.minimum_requirements}
              onChange={(event) => update({ minimum_requirements: event.target.value })}
              className="mt-2"
              rows={3}
              maxLength={1000}
            />
          </div>

          <div>
            <Label htmlFor="item-tags">Tags (separadas por vírgula)</Label>
            <Input
              id="item-tags"
              value={tagsText}
              onChange={(event) => setTagsText(event.target.value)}
              className="mt-2"
              placeholder="produtividade, open source"
            />
          </div>

          <section className="grid gap-4 sm:grid-cols-2">
            <ImageUploadField
              label="Ícone"
              value={form.icon_url}
              onChange={(url) => update({ icon_url: url })}
              hint="PNG, JPG, WEBP, GIF ou SVG · até 10 MB · exibido inteiro (contain)"
            />
            <ImageUploadField
              label="Capa"
              value={form.cover_url}
              onChange={(url) => update({ cover_url: url })}
              aspect="wide"
              hint="Imagem larga usada no topo da página do item."
            />
          </section>

          <MultiImageField
            label="Capturas de tela"
            values={form.screenshots || []}
            onChange={(urls) => update({ screenshots: urls })}
          />

          <section className="space-y-3 rounded-xl border border-border p-4">
            <FileUploadField
              label="Pacote de instalação (upload)"
              value={form.file_url}
              onChange={(url) => update({ file_url: url })}
              onSize={(size) => update({ file_size: size })}
              hint="Se o arquivo exceder o limite de upload, cadastre um endereço externo abaixo."
            />
            <div>
              <Label htmlFor="item-download">Endereço externo de download</Label>
              <Input
                id="item-download"
                value={form.download_url}
                onChange={(event) => update({ download_url: event.target.value })}
                placeholder="https://..."
                className="mt-2"
              />
              <p className="mt-1.5 text-[11px] text-muted-foreground">
                Tem prioridade sobre o arquivo enviado quando preenchido.
              </p>
            </div>
          </section>

          <section className="flex flex-wrap items-center gap-6 rounded-xl border border-border p-4">
            <div>
              <Label>Status</Label>
              <Select value={form.status} onValueChange={(value) => update({ status: value })}>
                <SelectTrigger className="mt-2 w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Rascunho</SelectItem>
                  <SelectItem value="published">Publicado</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-3">
              <Switch
                checked={Boolean(form.featured)}
                onCheckedChange={(value) => update({ featured: value })}
                id="item-featured"
              />
              <Label htmlFor="item-featured">Destacar na home</Label>
            </div>
          </section>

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
              {item ? "Salvar alterações" : "Criar item"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}