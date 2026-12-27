import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, UserPlus, Users } from "lucide-react";
import { useState } from "react";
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

export const Route = createFileRoute("/_authed/admin/usuarios")({
  component: AdminUsuarios,
});

function AdminUsuarios() {
  const queryClient = useQueryClient();
  const [term, setTerm] = useState("");

  const { data: users = [], isLoading } = useQuery({
    queryKey: ["dvx", "admin-users"],
    queryFn: async () => {
      const result = await base44.entities.User.list();
      return Array.isArray(result) ? result : result?.items || [];
    },
  });

  const filtered = term.trim()
    ? users.filter((user) =>
        `${user.full_name || ""} ${user.email || ""} ${user.username || ""}`
          .toLowerCase()
          .includes(term.trim().toLowerCase())
      )
    : users;

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <p className="text-sm text-muted-foreground">
          {users.length} {users.length === 1 ? "conta" : "contas"} no aplicativo
        </p>
        <Input
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          placeholder="Buscar por nome ou e-mail"
          className="h-10 w-full sm:ml-auto sm:max-w-xs"
          aria-label="Buscar usuários"
        />
        <InviteDialog
          onInvited={() => queryClient.invalidateQueries({ queryKey: ["dvx", "admin-users"] })}
        />
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="dvx-skeleton h-14 rounded-2xl" />
          ))}
        </div>
      ) : filtered.length ? (
        <ul className="space-y-2">
          {filtered.map((user) => (
            <li
              key={user.id}
              className="flex flex-wrap items-center gap-3 rounded-2xl border border-border/80 bg-card/60 p-4"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground">
                  {user.full_name || user.username || "Sem nome"}
                </p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {user.email}
                  {user.username ? ` · @${user.username}` : ""}
                  {user.created_date
                    ? ` · desde ${new Date(user.created_date).toLocaleDateString("pt-BR")}`
                    : ""}
                </p>
              </div>
              <span
                className={
                  user.role === "admin"
                    ? "rounded-full bg-primary/15 px-2.5 py-1 text-[10px] font-semibold uppercase text-primary"
                    : "rounded-full bg-secondary px-2.5 py-1 text-[10px] font-semibold uppercase text-muted-foreground"
                }
              >
                {user.role === "admin" ? "Administrador" : "Usuário"}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 px-6 py-14 text-center">
          <Users className="mx-auto h-5 w-5 text-muted-foreground" aria-hidden="true" />
          <p className="mt-3 font-heading text-base font-semibold text-foreground">
            Nenhuma conta encontrada
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Convide alguém para acessar o aplicativo pelo botão “Convidar”.
          </p>
        </div>
      )}
    </div>
  );
}

function InviteDialog({ onInvited }) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("user");
  const [error, setError] = useState("");

  const invite = useMutation({
    mutationFn: async () => base44.users.inviteUser(email.trim(), role),
    onSuccess: () => {
      onInvited?.();
      toast.success("Convite enviado.");
      setOpen(false);
      setEmail("");
      setRole("user");
    },
    onError: (err) => setError(err?.message || "Não foi possível enviar o convite."),
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <UserPlus className="mr-2 h-4 w-4" />
          Convidar
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Convidar usuário</DialogTitle>
          <DialogDescription>
            A pessoa recebe um convite por e-mail e escolhe a própria senha.
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            setError("");
            if (!email.includes("@")) {
              setError("Informe um e-mail válido.");
              return;
            }
            invite.mutate();
          }}
        >
          <div>
            <Label htmlFor="invite-email">E-mail</Label>
            <Input
              id="invite-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-2"
              placeholder="pessoa@email.com"
            />
          </div>
          <div>
            <Label>Função</Label>
            <Select value={role} onValueChange={setRole}>
              <SelectTrigger className="mt-2">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="user">Usuário</SelectItem>
                <SelectItem value="admin">Administrador</SelectItem>
              </SelectContent>
            </Select>
            <p className="mt-1.5 text-[11px] text-muted-foreground">
              Administradores podem ver e alterar todos os dados e gerenciar contas.
            </p>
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
            <Button type="submit" disabled={invite.isPending}>
              {invite.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Enviar convite
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}