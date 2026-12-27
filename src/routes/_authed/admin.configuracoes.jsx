import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Settings } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { ImageUploadField } from "@/components/admin/UploadField";
import { Button } from "@/components/ui/button";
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
import { useSiteSettings } from "@/lib/useCatalog";

export const Route = createFileRoute("/_authed/admin/configuracoes")({
  component: AdminConfiguracoes,
});

const THEMES = [
  { value: "abyss", label: "Abyss (azul profundo)" },
  { value: "ocean", label: "Ocean" },
  { value: "crimson", label: "Crimson" },
  { value: "aurora", label: "Aurora" },
  { value: "flame", label: "Flame" },
  { value: "gold", label: "Gold" },
];

function AdminConfiguracoes() {
  const queryClient = useQueryClient();
  const { settings, isLoading } = useSiteSettings();
  const [form, setForm] = useState({
    site_name: "DVX Store",
    slogan: "Seu mundo digital em um só lugar.",
    logo_url: "",
    banner_url: "",
    default_theme: "abyss",
    maintenance_mode: false,
  });
  const [announcements, setAnnouncements] = useState("");

  useEffect(() => {
    if (!settings) return;
    setForm({
      site_name: settings.site_name || "DVX Store",
      slogan: settings.slogan || "",
      logo_url: settings.logo_url || "",
      banner_url: settings.banner_url || "",
      default_theme: settings.default_theme || "abyss",
      maintenance_mode: Boolean(settings.maintenance_mode),
    });
    setAnnouncements(Array.isArray(settings.announcements) ? settings.announcements.join("\n") : "");
  }, [settings]);

  const save = useMutation({
    mutationFn: async () => {
      const payload = {
        ...form,
        announcements: announcements
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean),
      };
      if (settings?.id) return base44.entities.SiteSettings.update(settings.id, payload);
      return base44.entities.SiteSettings.create(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dvx", "settings"] });
      queryClient.invalidateQueries({ queryKey: ["dvx", "home"] });
      toast.success("Configurações salvas.");
    },
    onError: () => toast.error("Não foi possível salvar as configurações."),
  });

  if (isLoading) {
    return <div className="dvx-skeleton h-72 rounded-2xl" />;
  }

  return (
    <form
      className="max-w-3xl space-y-5"
      onSubmit={(event) => {
        event.preventDefault();
        save.mutate();
      }}
    >
      <section className="space-y-4 rounded-2xl border border-border/80 bg-card/60 p-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <Label htmlFor="cfg-name">Nome da loja</Label>
            <Input
              id="cfg-name"
              value={form.site_name}
              onChange={(event) => setForm({ ...form, site_name: event.target.value })}
              className="mt-2"
              maxLength={60}
            />
          </div>
          <div>
            <Label htmlFor="cfg-slogan">Slogan</Label>
            <Input
              id="cfg-slogan"
              value={form.slogan}
              onChange={(event) => setForm({ ...form, slogan: event.target.value })}
              className="mt-2"
              maxLength={120}
            />
          </div>
        </div>

        <div>
          <Label htmlFor="cfg-announcements">Avisos do topo (um por linha)</Label>
          <Textarea
            id="cfg-announcements"
            value={announcements}
            onChange={(event) => setAnnouncements(event.target.value)}
            className="mt-2"
            rows={3}
            placeholder="Nova versão do DVX Player disponível."
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <Label>Tema padrão</Label>
            <Select
              value={form.default_theme}
              onValueChange={(value) => setForm({ ...form, default_theme: value })}
            >
              <SelectTrigger className="mt-2">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {THEMES.map((theme) => (
                  <SelectItem key={theme.value} value={theme.value}>
                    {theme.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-3 self-end rounded-xl border border-border px-4 py-3">
            <Switch
              id="cfg-maintenance"
              checked={form.maintenance_mode}
              onCheckedChange={(value) => setForm({ ...form, maintenance_mode: value })}
            />
            <Label htmlFor="cfg-maintenance">Modo de manutenção</Label>
          </div>
        </div>
      </section>

      <section className="grid gap-4 rounded-2xl border border-border/80 bg-card/60 p-5 sm:grid-cols-2">
        <ImageUploadField
          label="Logo"
          value={form.logo_url}
          onChange={(url) => setForm({ ...form, logo_url: url })}
          hint="Opcional: substitui a marca padrão no cabeçalho."
        />
        <ImageUploadField
          label="Banner da home"
          value={form.banner_url}
          onChange={(url) => setForm({ ...form, banner_url: url })}
          aspect="wide"
          hint="Imagem larga exibida no topo da página inicial."
        />
      </section>

      <div className="flex items-center justify-between gap-3 rounded-2xl border border-border/80 bg-card/60 p-4">
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <Settings className="h-4 w-4" aria-hidden="true" />
          As alterações aparecem no site assim que você publicar.
        </p>
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          Salvar configurações
        </Button>
      </div>
    </form>
  );
}