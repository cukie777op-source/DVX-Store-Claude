import { ImagePlus, Loader2, Upload, X } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif", "image/svg+xml"];
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

export async function uploadPublicFile(file) {
  const { file_url: fileUrl } = await base44.integrations.Core.UploadPublicFile({ file });
  return fileUrl;
}

function validateImage(file) {
  if (!IMAGE_TYPES.includes(file.type)) {
    throw new Error("Formato inválido. Use PNG, JPG, WEBP, GIF ou SVG.");
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error("A imagem deve ter no máximo 10 MB.");
  }
}

export function ImageUploadField({ label, value, onChange, hint, aspect = "square" }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);

  async function handleFile(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setBusy(true);
    try {
      validateImage(file);
      const url = await uploadPublicFile(file);
      onChange(url);
      toast.success("Imagem enviada.");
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
          className={
            aspect === "wide"
              ? "flex h-16 w-28 items-center justify-center overflow-hidden rounded-xl border border-border bg-secondary/50"
              : "flex h-16 w-16 items-center justify-center overflow-hidden rounded-xl border border-border bg-secondary/50"
          }
        >
          {value ? (
            <img src={value} alt="" className="h-full w-full object-contain" />
          ) : (
            <ImagePlus className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
          )}
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={busy}
              onClick={() => inputRef.current?.click()}
            >
              {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {value ? "Substituir" : "Enviar"}
            </Button>
            {value ? (
              <Button type="button" variant="ghost" size="sm" onClick={() => onChange("")}>
                <X className="mr-1 h-3.5 w-3.5" />
                Limpar
              </Button>
            ) : null}
          </div>
          {hint ? <p className="mt-1.5 text-[11px] text-muted-foreground">{hint}</p> : null}
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
        className="hidden"
        onChange={handleFile}
      />
    </div>
  );
}

export function MultiImageField({ label, values = [], onChange, hint }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);

  async function handleFiles(event) {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    if (!files.length) return;
    setBusy(true);
    try {
      const urls = [];
      for (const file of files) {
        validateImage(file);
        urls.push(await uploadPublicFile(file));
      }
      onChange([...values, ...urls]);
      toast.success("Capturas enviadas.");
    } catch (error) {
      toast.error(error.message || "Não foi possível enviar as capturas.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <Label>{label}</Label>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
        >
          {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ImagePlus className="mr-2 h-4 w-4" />}
          Adicionar
        </Button>
      </div>
      {values.length ? (
        <div className="mt-2 flex flex-wrap gap-2">
          {values.map((url, index) => (
            <div key={`${url}-${index}`} className="relative h-20 w-32 overflow-hidden rounded-lg border border-border">
              <img src={url} alt="" className="h-full w-full object-cover" />
              <button
                type="button"
                aria-label="Remover captura"
                onClick={() => onChange(values.filter((_, position) => position !== index))}
                className="absolute right-1 top-1 rounded-md bg-background/80 p-1 text-muted-foreground hover:text-destructive"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-2 text-[11px] text-muted-foreground">{hint || "Nenhuma captura enviada."}</p>
      )}
      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="hidden"
        onChange={handleFiles}
      />
    </div>
  );
}

export function FileUploadField({ label, value, onChange, onSize, hint }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [fileName, setFileName] = useState("");

  async function handleFile(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setBusy(true);
    try {
      const url = await uploadPublicFile(file);
      onChange(url);
      setFileName(file.name);
      if (onSize) {
        const megabytes = file.size / (1024 * 1024);
        onSize(`${megabytes.toFixed(1).replace(".", ",")} MB`);
      }
      toast.success("Arquivo enviado.");
    } catch (error) {
      toast.error(
        error?.message ||
          "Não foi possível enviar o arquivo. Se ele for grande demais, use um endereço externo de download."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <Label>{label}</Label>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
        >
          {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
          Enviar arquivo
        </Button>
        {value ? (
          <>
            <a
              href={value}
              target="_blank"
              rel="noopener noreferrer"
              className="max-w-[220px] truncate text-xs text-primary hover:underline"
            >
              {fileName || "Arquivo enviado"}
            </a>
            <Button type="button" variant="ghost" size="sm" onClick={() => onChange("")}>
              <X className="mr-1 h-3.5 w-3.5" />
              Remover
            </Button>
          </>
        ) : null}
      </div>
      {hint ? <p className="mt-1.5 text-[11px] text-muted-foreground">{hint}</p> : null}
      <input ref={inputRef} type="file" className="hidden" onChange={handleFile} />
    </div>
  );
}