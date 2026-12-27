import { useMutation } from "@tanstack/react-query";
import { Flag, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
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
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const REASONS = [
  { value: "malware", label: "Arquivo suspeito ou malware" },
  { value: "broken_download", label: "Download quebrado" },
  { value: "wrong_info", label: "Informações incorretas" },
  { value: "copyright", label: "Violação de direitos" },
  { value: "inappropriate", label: "Conteúdo inadequado" },
  { value: "other", label: "Outro motivo" },
];

export default function ReportDialog({ item }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("broken_download");
  const [description, setDescription] = useState("");

  const submit = useMutation({
    mutationFn: async () =>
      base44.entities.Report.create({
        app_id: item.id,
        app_title: item.title,
        user_id: user?.id || "",
        reporter_email: user?.email || "",
        reason,
        description: description.trim(),
        status: "open",
      }),
    onSuccess: () => {
      toast.success("Denúncia registrada. A curadoria vai analisar.");
      setOpen(false);
      setDescription("");
    },
    onError: () => toast.error("Não foi possível registrar a denúncia."),
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-card/60 px-4 py-3 text-sm font-semibold text-muted-foreground transition-colors hover:border-destructive/50 hover:text-destructive"
        >
          <Flag className="h-4 w-4" aria-hidden="true" />
          Reportar problema
        </button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Reportar problema</DialogTitle>
          <DialogDescription>
            Conte o que aconteceu com “{item.title}”. A curadoria da DVX Store revisa todos os
            relatos.
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            submit.mutate();
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="report-reason">Motivo</Label>
            <Select value={reason} onValueChange={setReason}>
              <SelectTrigger id="report-reason">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {REASONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="report-description">Detalhes (opcional)</Label>
            <Textarea
              id="report-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={1000}
              rows={4}
              placeholder="Descreva o problema encontrado"
            />
          </div>

          <DialogFooter>
            <Button type="submit" disabled={submit.isPending}>
              {submit.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Enviar denúncia
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}