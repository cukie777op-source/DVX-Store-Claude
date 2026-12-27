import { Link } from "@tanstack/react-router";
import { ShieldAlert } from "lucide-react";

export default function AccessDenied({
  title = "Acesso negado",
  description = "Sua conta não tem permissão para abrir esta área. Se você acredita que isso é um engano, fale com a curadoria da DVX Store.",
}) {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center px-4 py-24 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-destructive/40 bg-destructive/10">
        <ShieldAlert className="h-6 w-6 text-destructive" aria-hidden="true" />
      </div>
      <h1 className="mt-6 font-heading text-2xl font-bold text-foreground">{title}</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link to="/" className="dvx-btn-primary">
          Voltar ao início
        </Link>
        <Link to="/catalogo" className="dvx-btn-ghost">
          Ver catálogo
        </Link>
      </div>
    </div>
  );
}