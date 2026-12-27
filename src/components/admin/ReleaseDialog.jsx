import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { FileUploadField } from "@/components/admin/UploadField";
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
import { Textarea } from "@/components/ui/textarea";

function today() {
  return new Date().toISOString().slice(0, 10);
}

export default function ReleaseDialog({ item, trigger }) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [version, setVersion] = useState("");
  const [notes, setNotes] = useState("");
  const [releaseDate, setReleaseDate] = useState(today());
  const [fileUrl, setFileUrl] = useState("");
  const [fileSize, setFileSize] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setVersion(item?.current_version || "");
    setNotes("");
    setReleaseDate(today());
    setFileUrl(item?.file_url || "");
    setFileSize(item?.file_size || "");
    setError("");
  }, [open, item]);

  const save = useMutation({
    mutationFn: async () => {
      await base44.entities.AppRelease.create({
        app_id: item.id,
        version: version.trim(),
        release_notes: notes.trim(),
        file_url: fileUrl,
        file_size: fileSize,
        release_date: releaseDate,
        status: "published",
      });
      await base44.entities.AppItem.update(item.id, {
        current_version: version.trim(),
        file_url: fileUrl || item.file_url || "",
        file_size: fileSize || item.file_size || "",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dvx", "admin-items"] });
      queryClient.invalidateQueries({ queryKey: ["dvx", "releases", item.id] });
      queryClient.invalidateQueries({ queryKey: ["dvx", "item", item.slug] });
      toast.success("Nova versão publicada.");
      setOpen(false);
    },
    onError: (err) => setError(err?.message || "Não foi possível publicar a versão."),
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Nova versão — {item.title}</DialogTitle>
          <DialogDescription>
            A versão entra no histórico público e atualiza a versão atual do item.
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            setError("");
            if (!version.trim()) {
              setError("Informe o número da versão.");
              return;
            }
            save.mutate();
          }}
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="release-version">Versão *</Label>
              <Input
                id="release-version"
                value={version}
                onChange={(event) => setVersion(event.target.value)}
                className="mt-2"
                placeholder="1.2.0"
                maxLength={30}
              />
            </div>
            <div>
              <Label htmlFor="release-date">Data</Label>
              <Input
                id="release-date"
                type="date"
                value={releaseDate}
                onChange={(event) => setReleaseDate(event.target.value)}
                className="mt-2"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="release-notes">Notas da versão</Label>
            <Textarea
              id="release-notes"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              className="mt-2"
              rows={4}
              maxLength={3000}
            />
          </div>

          <FileUploadField
            label="Arquivo desta versão"
            value={fileUrl}
            onChange={setFileUrl}
            onSize={setFileSize}
            hint="Opcional: mantenha o arquivo atual se não houver mudança."
          />

          <div>
            <Label htmlFor="release-size">Tamanho</Label>
            <Input
              id="release-size"
              value={fileSize}
              onChange={(event) => setFileSize(event.target.value)}
              className="mt-2"
              placeholder="128 MB"
              maxLength={30}
            />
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
              Publicar versão
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}