import { Link } from "@tanstack/react-router";
import { Megaphone, Rocket } from "lucide-react";
import EmptyState from "@/components/dvx/EmptyState";
import SectionHeader from "@/components/dvx/SectionHeader";

export default function NewsSection({ announcements = [] }) {
  return (
    <section className="mx-auto w-full max-w-[1400px] px-4 py-10 sm:px-6 lg:px-8">
      <SectionHeader
        eyebrow="Novidades"
        title="O que está chegando na DVX"
        description="Avisos oficiais da loja, publicados pela curadoria."
        action={{ to: "/catalogo", search: { sort: "newest" }, label: "Ver lançamentos" }}
      />

      {announcements.length ? (
        <div className="grid gap-3 md:grid-cols-2">
          {announcements.map((note, index) => (
            <article
              key={`${note}-${index}`}
              className="rounded-2xl border border-border/80 bg-card/70 p-6"
            >
              <Megaphone className="h-5 w-5 text-primary" aria-hidden="true" />
              <p className="mt-4 text-sm leading-relaxed text-foreground">{note}</p>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Rocket}
          title="Estamos estreando o catálogo"
          description="A DVX Store está começando agora. Novos aplicativos e jogos entram na loja com ficha técnica completa e histórico de versões. Publique os primeiros itens pelo painel administrativo."
          action={{ to: "/catalogo", label: "Ver o catálogo" }}
        />
      )}

      <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-border/70 bg-card/50 px-5 py-4">
        <p className="text-sm text-muted-foreground">
          É desenvolvedor e quer publicar na DVX?
        </p>
        <Link to="/contato" className="text-sm font-semibold text-primary hover:underline">
          Falar com a curadoria
        </Link>
      </div>
    </section>
  );
}