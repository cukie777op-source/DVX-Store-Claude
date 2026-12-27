import { useServerFn } from "@tanstack/react-start";
import { ImagePlus, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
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
import { useTheme } from "@/components/dvx/ThemeProvider";
import { useAuth } from "@/lib/AuthContext";
import { claimUsername } from "@/lib/server-fns";
import { cn } from "@/lib/utils";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED = ["image/png", "image/jpeg", "image/webp", "image/gif"];

async function uploadImage(file) {
  if (!ALLOWED.includes(file.type)) {
    throw new Error("Formato inválido. Use PNG, JPG, WEBP ou GIF.");
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error("A imagem deve ter no máximo 5 MB.");
  }
  const { file_url: fileUrl } = await base44.integrations.Core.UploadPublicFile({ file });
  return fileUrl;
}

function ImageField({ label, value, onChange, aspect }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);

  async function handleFile(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setBusy(true);
    try {
      const url = await uploadImage(file);
      onChange(url);
      toast.success("Imagem atualizada.");
    } catch (error) {
      toast.error(error.message || "Não foi possível enviar a imagem.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <Label>{label}</Label>
      <div className="mt-2 flex items-center gap-3">
        <div
          className={cn(
            "flex items-center justify-center overflow-hidden rounded-xl border border-border bg-secondary/50",
            aspect === "banner" ? "h-16 w-28" : "h-16 w-16"
          )}
        >
          {value ? (
            <img src={value} alt="" className="h-full w-full object-cover" />
          ) : (
            <ImagePlus className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
          )}
        </div>
        <div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
          >
            {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            {value ? "Substituir" : "Enviar imagem"}
          </Button>
          <p className="mt-1.5 text-[11px] text-muted-foreground">
            PNG, JPG, WEBP ou GIF · até 5 MB · armazenada publicamente
          </p>
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="hidden"
        onChange={handleFile}
      />
    </div>
  );
}

export default function ProfileEditDialog({ profile, trigger }) {
  const { user, refresh } = useAuth();
  const {
    themes,
    themeId,
    setTheme,
    setSoundEnabled,
    setReducedEffects,
  } = useTheme();
  const claim = useServerFn(claimUsername);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [avatar, setAvatar] = useState("");
  const [banner, setBanner] = useState("");
  const [visibility, setVisibility] = useState("public");
  const [sound, setSound] = useState(true);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (!open) return;
    setDisplayName(user?.display_name || user?.full_name || "");
    setUsername(profile?.username || user?.username || "");
    setBio(user?.bio || "");
    setAvatar(user?.avatar_url || "");
    setBanner(user?.banner_url || "");
    setVisibility(user?.profile_visibility || "public");
    setSound(user?.sound_enabled !== false);
    setReduced(Boolean(user?.reduced_effects));
    setError("");
  }, [open, user, profile]);

  async function handleSave() {
    setError("");
    if (username && !/^[a-zA-Z0-9._-]{3,30}$/.test(username)) {
      setError("O nome de usuário deve ter de 3 a 30 caracteres (letras, números, . _ -).");
      return;
    }
    setSaving(true);
    try {
      if (username && username.toLowerCase() !== (profile?.username || "")) {
        const result = await claim({ data: { username } });
        if (!result?.ok) {
          setError("Este nome de usuário já está em uso.");
          setSaving(false);
          return;
        }
      }
      await base44.auth.updateMe({
        display_name: displayName.slice(0, 60),
        bio: bio.slice(0, 500),
        avatar_url: avatar,
        banner_url: banner,
        profile_visibility: visibility,
        sound_enabled: sound,
        reduced_effects: reduced,
      });
      await refresh();
      toast.success("Perfil atualizado.");
      setOpen(false);
    } catch (err) {
      setError(err?.message || "Não foi possível salvar o perfil.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Editar perfil</DialogTitle>
          <DialogDescription>
            Suas imagens são armazenadas publicamente e aparecem para quem visita o perfil.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="profile-name">Nome de exibição</Label>
              <Input
                id="profile-name"
                value={displayName}
                maxLength={60}
                onChange={(event) => setDisplayName(event.target.value)}
                className="mt-2"
              />
            </div>
            <div>
              <Label htmlFor="profile-username">Nome de usuário</Label>
              <Input
                id="profile-username"
                value={username}
                maxLength={30}
                placeholder="seu.usuario"
                onChange={(event) => setUsername(event.target.value)}
                className="mt-2"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="profile-bio">Biografia</Label>
            <Textarea
              id="profile-bio"
              value={bio}
              maxLength={500}
              rows={3}
              onChange={(event) => setBio(event.target.value)}
              className="mt-2"
              placeholder="Conte o que você usa, joga ou desenvolve."
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <ImageField label="Avatar" value={avatar} onChange={setAvatar} />
            <ImageField label="Banner de capa" value={banner} onChange={setBanner} aspect="banner" />
          </div>

          <div>
            <Label>Tema da interface</Label>
            <div className="mt-2 flex flex-wrap gap-2">
              {themes.map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => setTheme(theme.id)}
                  aria-pressed={themeId === theme.id}
                  className={cn(
                    "flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-colors",
                    themeId === theme.id
                      ? "border-primary/70 text-foreground"
                      : "border-border text-muted-foreground hover:text-foreground"
                  )}
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full"
                    style={{ backgroundColor: theme.swatch }}
                  />
                  {theme.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex items-center justify-between rounded-xl border border-border px-4 py-3">
              <div>
                <p className="text-sm font-medium text-foreground">Efeitos sonoros</p>
                <p className="text-[11px] text-muted-foreground">Som de troca de tema</p>
              </div>
              <Switch
                checked={sound}
                onCheckedChange={(value) => {
                  setSound(value);
                  setSoundEnabled(value);
                }}
              />
            </div>
            <div className="flex items-center justify-between rounded-xl border border-border px-4 py-3">
              <div>
                <p className="text-sm font-medium text-foreground">Desempenho reduzido</p>
                <p className="text-[11px] text-muted-foreground">Menos partículas e efeitos</p>
              </div>
              <Switch
                checked={reduced}
                onCheckedChange={(value) => {
                  setReduced(value);
                  setReducedEffects(value);
                }}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="profile-visibility">Visibilidade do perfil</Label>
            <Select value={visibility} onValueChange={setVisibility}>
              <SelectTrigger id="profile-visibility" className="mt-2">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="public">Público</SelectItem>
                <SelectItem value="private">Privado (só você e admins)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {error ? (
            <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          ) : null}
        </div>

        <DialogFooter>
          <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button type="button" onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Salvar alterações
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}