import { CalendarClock, HardDrive, Layers, MonitorCheck, Package, Tag } from "lucide-react";
import DownloadButton from "@/components/app-detail/DownloadButton";
import FavoriteButton from "@/components/app-detail/FavoriteButton";
import ReportDialog from "@/components/app-detail/ReportDialog";
import ShareButton from "@/components/app-detail/ShareButton";
import { formatDownloads } from "@/components/dvx/AppCard";

function Row({ icon: Icon, label, value }) {
  if (!value) return null;
  return (
    <div className="flex items-start justify-between gap-3 border-b border-border/60 py-2.5 last:border-b-0">
      <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        {label}
      </span>
      <span className="text-right text-xs font-medium text-foreground">{value}</span>
    </div>
  );
}

export default function ActionPanel({ item, categoryName }) {
  const updated = item.updated_date
    ? new Date(item.updated_date).toLocaleDateString("pt-BR", { timeZone: "UTC" })
    : null;

  return (
    <aside className="lg:sticky lg:top-24">
      <div className="dvx-surface p-5">
        <DownloadButton item={item} />
        <div className="mt-3 grid gap-2">
          <FavoriteButton item={item} />
          <ShareButton item={item} />
        </div>

        <div className="mt-5 border-t border-border/60 pt-2">
          <Row icon={Package} label="Versão" value={item.current_version} />
          <Row icon={HardDrive} label="Tamanho" value={item.file_size} />
          <Row icon={CalendarClock} label="Atualizado" value={updated} />
          <Row icon={Tag} label="Categoria" value={categoryName} />
          <Row icon={Layers} label="Desenvolvedor" value={item.developer} />
          <Row icon={MonitorCheck} label="Compatibilidade" value={item.compatibility} />
        </div>

        <div className="mt-4 rounded-xl bg-secondary/50 px-3 py-2.5 text-center">
          <p className="font-heading text-lg font-bold text-foreground">
            {formatDownloads(item.download_count)}
          </p>
          <p className="text-[11px] uppercase tracking-widest text-muted-foreground">Downloads</p>
        </div>

        <div className="mt-3">
          <ReportDialog item={item} />
        </div>
      </div>
    </aside>
  );
}