import { Share2 } from "lucide-react";
import { toast } from "sonner";

export default function ShareButton({ item }) {
  async function handleShare() {
    const url = typeof window === "undefined" ? "" : window.location.href;
    const payload = {
      title: `${item.title} — DVX Store`,
      text: item.short_description || "Veja na DVX Store",
      url,
    };
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share(payload);
        return;
      } catch {
        /* usuário cancelou: cai no copiar link */
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copiado para a área de transferência.");
    } catch {
      toast.error("Não foi possível copiar o link.");
    }
  }

  return (
    <button
      type="button"
      onClick={handleShare}
      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-card/60 px-4 py-3 text-sm font-semibold text-foreground transition-colors hover:border-primary/60 hover:text-primary"
    >
      <Share2 className="h-4 w-4" aria-hidden="true" />
      Compartilhar
    </button>
  );
}