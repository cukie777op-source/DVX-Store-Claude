import { ChevronLeft, ChevronRight, Download, Loader2 } from "lucide-react";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { registerDownload } from "@/lib/server-fns";

export default function DownloadButton({ item, className }) {
  const register = useServerFn(registerDownload);
  const [busy, setBusy] = useState(false);

  async function handleDownload() {
    if (busy) return;
    const fallback = item.download_url || item.file_url || "";
    setBusy(true);
    try {
      const result = await register({ data: { appId: item.id } });
      const url = result?.downloadUrl || fallback;
      if (!url) {
        toast.error("O arquivo ainda não foi cadastrado pela curadoria.");
        return;
      }
      const link = document.createElement("a");
      link.href = url;
      link.rel = "noopener noreferrer";
      link.target = "_blank";
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success("Download iniciado.");
    } catch {
      if (fallback) {
        window.open(fallback, "_blank", "noopener,noreferrer");
      } else {
        toast.error("Não foi possível iniciar o download agora.");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleDownload}
      disabled={busy}
      className={className || "dvx-btn-primary w-full"}
    >
      {busy ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        <Download className="h-4 w-4" aria-hidden="true" />
      )}
      {busy ? "Preparando..." : "Baixar aplicativo"}
    </button>
  );
}

export function GalleryArrow({ direction, onClick, disabled }) {
  const Icon = direction === "prev" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={direction === "prev" ? "Imagem anterior" : "Próxima imagem"}
      className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border bg-background/80 text-foreground backdrop-blur transition-colors hover:border-primary/60 disabled:opacity-40"
    >
      <Icon className="h-5 w-5" />
    </button>
  );
}