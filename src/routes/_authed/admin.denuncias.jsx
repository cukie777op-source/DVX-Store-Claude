import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Flag, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { pageOf } from "@/lib/useCatalog";

export const Route = createFileRoute("/_authed/admin/denuncias")({
  component: AdminDenuncias,
});

const REASONS = {
  malware: "Possível malware",
  broken_download: "Download quebrado",
  wrong_info: "Informação incorreta",
  copyright: "Direitos autorais",
  inappropriate: "Conteúdo impróprio",
  other: "Outro",
};

const STATUS_LABEL = {
  open: "Aberta",
  reviewing: "Em análise",
  resolved: "Resolvida",
  dismissed: "Descartada",
};

function AdminDenuncias() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState("open");

  const { data: reports = [], isLoading } = useQuery({
    queryKey: ["dvx", "admin-reports", status],
    queryFn: async () => {
      const filter = status === "all" ? {} : { status };
      return pageOf(await base44.entities.Report.filter(filter, { sort: "-created_date", limit: 100 }));
    },
  });

  const update = useMutation({
    mutationFn: async ({ id, next }) => base44.entities.Report.update(id, { status: next }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dvx", "admin-reports"] });
      queryClient.invalidateQueries({ queryKey: ["dvx", "admin-stats"] });
      toast.success("Denúncia atualizada.");
    },
    onError: () => toast.error("Não foi possível atualizar a denúncia."),
  });

  const remove = useMutation({
    mutationFn: async (id) => base44.entities.Report.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dvx", "admin-reports"] });
      queryClient.invalidateQueries({ queryKey: ["dvx", "admin-stats"] });
      toast.success("Denúncia excluída.");
    },
    onError: () => toast.error("Não foi possível excluir a denúncia."),
  });

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <p className="text-sm text-muted-foreground">
          Relatos enviados por visitantes sobre problemas nos itens.
        </p>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="ml-auto h-10 w-44" aria-label="Filtrar denúncias">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="open">Abertas</SelectItem>
            <SelectItem value="reviewing">Em análise</SelectItem>
            <SelectItem value="resolved">Resolvidas</SelectItem>
            <SelectItem value="dismissed">Descartadas</SelectItem>
            <SelectItem value="all">Todas</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="dvx-skeleton h-24 rounded-2xl" />
          ))}
        </div>
      ) : reports.length ? (
        <ul className="space-y-2">
          {reports.map((report) => (
            <li key={report.id} className="rounded-2xl border border-border/80 bg-card/60 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground">
                    {report.app_title || "Item"}
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {REASONS[report.reason] || report.reason} ·{" "}
                    {report.created_date
                      ? new Date(report.created_date).toLocaleDateString("pt-BR")
                      : ""}{" "}
                    · {STATUS_LABEL[report.status] || report.status}
                  </p>
                  {report.reporter_email ? (
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {report.reporter_email}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <Select
                    value={report.status}
                    onValueChange={(next) => update.mutate({ id: report.id, next })}
                  >
                    <SelectTrigger className="h-8 w-36" aria-label="Alterar status da denúncia">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(STATUS_LABEL).map(([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="sm" aria-label="Excluir denúncia">
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Excluir esta denúncia?</AlertDialogTitle>
                        <AlertDialogDescription>
                          O relato é removido definitivamente do banco.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={() => remove.mutate(report.id)}>
                          Excluir
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>

              {report.description ? (
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {report.description}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 px-6 py-14 text-center">
          <Flag className="mx-auto h-5 w-5 text-muted-foreground" aria-hidden="true" />
          <p className="mt-3 font-heading text-base font-semibold text-foreground">
            Nenhuma denúncia nesta lista
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Relatos de problemas enviados pelos visitantes aparecem aqui.
          </p>
        </div>
      )}
    </div>
  );
}