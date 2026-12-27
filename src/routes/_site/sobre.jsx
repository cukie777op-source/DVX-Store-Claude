import { createFileRoute, Link } from "@tanstack/react-router";
import { BadgeCheck, Globe2, Layers, ShieldCheck } from "lucide-react";
import PageHeader from "@/components/dvx/PageHeader";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_site/sobre")({
  head: () => ({
    meta: [
      { title: "Sobre a DVX Store" },
      {
        name: "description",
        content:
          "A DVX Store reúne aplicativos, jogos e ferramentas para Windows com fichas técnicas completas e curadoria técnica.",
      },
    ],
  }),
  component: SobrePage,
});

const PILLARS = [
  {
    icon: ShieldCheck,
    title: "Curadoria antes da publicação",
    text: "Cada ficha passa por revisão de informações: requisitos, versão, tamanho e origem do arquivo. Itens incompletos ficam como rascunho até serem corrigidos.",
  },
  {
    icon: Layers,
    title: "Fichas técnicas completas",
    text: "Requisitos mínimos, compatibilidade, capturas de tela e histórico de versões. Você decide o que instalar sabendo exatamente o que está levando.",
  },
  {
    icon: Globe2,
    title: "Feita para Brasil e Portugal",
    text: "Conteúdo em português, nomes de categoria claros e uma interface leve, que funciona bem em computadores modestos.",
  },
  {
    icon: BadgeCheck,
    title: "Origem sempre visível",
    text: "A loja reúne software da própria DVX e de outros desenvolvedores. Cada item informa quem publica, sem misturar as duas coisas.",
  },
];

function SobrePage() {
  return (
    <div>
      <PageHeader
        eyebrow="Sobre"
        title="Uma loja digital feita para quem usa Windows todos os dias."
        description="A DVX Store nasceu junto com a marca DVX, com uma ideia simples: reunir aplicativos, jogos e ferramentas em um só lugar, com informação honesta sobre cada item."
      />

      <div className="mx-auto w-full max-w-[1400px] px-4 pb-10 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <article
                key={pillar.title}
                className="rounded-2xl border border-border/80 bg-card/60 p-6"
              >
                <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
                <h2 className="mt-4 font-heading text-lg font-semibold text-foreground">
                  {pillar.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{pillar.text}</p>
              </article>
            );
          })}
        </div>

        <section className="mt-10 rounded-2xl border border-border/80 bg-card/40 p-6 sm:p-8">
          <h2 className="font-heading text-2xl font-bold text-foreground">Como a loja funciona</h2>
          <div className="mt-5 grid gap-6 sm:grid-cols-3">
            {[
              {
                step: "01",
                title: "Explore o catálogo",
                text: "Use a busca, as categorias e os filtros para encontrar o que precisa, seja um aplicativo de trabalho ou um jogo.",
              },
              {
                step: "02",
                title: "Leia a ficha completa",
                text: "Confira requisitos, versão atual, notas da comunidade e o histórico de versões antes de baixar.",
              },
              {
                step: "03",
                title: "Baixe e acompanhe",
                text: "O download é registrado na sua conta, os favoritos ficam salvos e cada nova versão aparece no histórico do item.",
              },
            ].map((item) => (
              <div key={item.step}>
                <p className="font-mono text-xs tracking-[0.2em] text-primary">{item.step}</p>
                <h3 className="mt-2 font-heading text-base font-semibold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <Button asChild size="lg">
            <Link to="/catalogo">Explorar o catálogo</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link to="/contato">Falar com a DVX</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}