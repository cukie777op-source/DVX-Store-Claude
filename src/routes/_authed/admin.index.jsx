import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  CheckCircle2,
  Download,
  FileEdit,
  Flag,
  Gamepad2,
  MessageSquare,
  MonitorDown,
  Users,
} from "lucide-react";
import { adminStats } from "@/lib/server-fns";

export const Route = createFileRoute("/_authed/admin/")({
  component: AdminDashboard,
});

const CARDS = [
  { key: "apps", label: "Aplicativos", icon: MonitorDown },
  { key: "games", label: "Jogos", icon: Gamepad2 },
  { key: "users", label: "Usuários", icon: Users },
  { key: "downloads", label: "Downloads registrados", icon: Download },
  { key: "reviews", label: "Avaliações", icon: MessageSquare },
  { key: "published", label: "Publicados", icon: CheckCircle2 },
  { key: "drafts", label: "Rascunhos", icon: FileEdit },
  { key: "pendingReports", label: "Denúncias abertas", icon: Flag },
];

function AdminDashboard() {
  const statsFn = useServerFn(adminStats);
  const { data, isLoading, isError } = useQuery({
    queryKey: ["dvx", "admin-stats"],
    queryFn: () => statsFn(),
  });

  if (isError) {
    return (
      <div className="rounded-2xl border border-destructive/40 bg-destructive/10 px-5 py-4 text-sm text-destructive">
        Não foi possível carregar as estatísticas. Recarregue a página.
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {CARDS.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.key} className="rounded-2xl border border-border/80 bg-card/70 p-4">
              <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
              <p className="mt-4 font-heading text-2xl font-bold text-foreground">
                {isLoading ? "—" : Number(data?.[card.key] || 0)}
              </p>
              <p className="text-[11px] uppercase tracking-widest text-muted-foreground">
                {card.label}
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-border/80 bg-card/60 p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-semibold text-foreground">
              Últimos cadastros
            </h2>
            <Link to="/admin/itens" className="text-xs font-semibold text-primary hover:underline">
              Gerenciar itens
            </Link>
          </div>
          {isLoading ? (
            <div className="dvx-skeleton mt-4 h-32 rounded-xl" />
          ) : (data?.recent || []).length ? (
            <ul className="mt-4 divide-y divide-border/60">
              {(data?.recent || []).map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{item.title}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {item.item_type === "game" ? "Jogo" : "Aplicativo"} ·{" "}
                      {item.status === "published" ? "publicado" : "rascunho"}
                    </p>
                  </div>
                  {item.slug ? (
                    <Link
                      to="/app/$slug"
                      params={{ slug: item.slug }}
                      className="shrink-0 text-xs text-primary hover:underline"
                    >
                      Ver
                    </Link>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">Nenhum item cadastrado ainda.</p>
          )}
        </section>

        <section className="rounded-2xl border border-border/80 bg-card/60 p-5">
          <h2 className="font-heading text-base font-semibold text-foreground">Moderação pendente</h2>
          <div className="mt-4 space-y-3 text-sm">
            <Link
              to="/admin/avaliacoes"
              className="flex items-center justify-between rounded-xl border border-border px-4 py-3 transition-colors hover:border-primary/60"
            >
              <span className="text-muted-foreground">Avaliações aguardando aprovação</span>
              <span className="font-heading text-lg font-bold text-foreground">
                {isLoading ? "—" : Number(data?.pendingReviews || 0)}
              </span>
            </Link>
            <Link
              to="/admin/denuncias"
              className="flex items-center justify-between rounded-xl border border-border px-4 py-3 transition-colors hover:border-primary/60"
            >
              <span className="text-muted-foreground">Denúncias abertas</span>
              <span className="font-heading text-lg font-bold text-foreground">
                {isLoading ? "—" : Number(data?.pendingReports || 0)}
              </span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}