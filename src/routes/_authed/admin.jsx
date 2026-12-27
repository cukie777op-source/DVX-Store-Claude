import { Link, Outlet, createFileRoute, useRouterState } from "@tanstack/react-router";
import {
  Flag,
  LayoutDashboard,
  MessageSquare,
  Package,
  Settings,
  Tags,
  Users,
} from "lucide-react";
import AccessDenied from "@/components/AccessDenied";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/admin")({
  head: () => ({
    meta: [{ title: "Painel administrativo — DVX Store" }, { name: "robots", content: "noindex" }],
  }),
  component: AdminLayout,
});

const TABS = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/admin/itens", label: "Itens", icon: Package },
  { to: "/admin/categorias", label: "Categorias", icon: Tags },
  { to: "/admin/avaliacoes", label: "Avaliações", icon: MessageSquare },
  { to: "/admin/denuncias", label: "Denúncias", icon: Flag },
  { to: "/admin/usuarios", label: "Usuários", icon: Users },
  { to: "/admin/configuracoes", label: "Configurações", icon: Settings },
];

function AdminLayout() {
  const { user } = Route.useRouteContext();
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  if (user?.role !== "admin") {
    return (
      <AccessDenied description="O painel administrativo é restrito a contas com permissão de administrador. Nenhuma alteração de função pode ser feita pelo próprio perfil." />
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 pb-14 pt-10 sm:px-6 lg:px-8">
      <header className="mb-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
          Administração
        </p>
        <h1 className="mt-2 font-heading text-3xl font-bold text-foreground">Painel DVX</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Todos os números vêm do banco de dados. As permissões são verificadas nas regras de acesso
          do banco, não apenas na interface.
        </p>
      </header>

      <nav className="mb-8 flex gap-1.5 overflow-x-auto pb-2" aria-label="Seções do painel">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = tab.exact ? pathname === tab.to : pathname.startsWith(tab.to);
          return (
            <Link
              key={tab.to}
              to={tab.to}
              className={cn(
                "inline-flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors",
                active
                  ? "border-primary/60 bg-primary/10 text-primary"
                  : "border-border text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {tab.label}
            </Link>
          );
        })}
      </nav>

      <Outlet />
    </div>
  );
}