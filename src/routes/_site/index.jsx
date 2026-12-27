import { createFileRoute } from "@tanstack/react-router";
import { Gamepad2, MonitorDown, PackageSearch, RefreshCw, Sparkles } from "lucide-react";
import AppSection from "@/components/dvx/AppSection";
import CategoryStrip from "@/components/dvx/CategoryStrip";
import CollectionsSection from "@/components/dvx/CollectionsSection";
import Hero from "@/components/dvx/Hero";
import NewsSection from "@/components/dvx/NewsSection";
import { useHomeData } from "@/lib/useCatalog";

export const Route = createFileRoute("/_site/")({
  head: () => ({
    meta: [
      { title: "DVX Store — Seu mundo digital em um só lugar" },
      {
        name: "description",
        content:
          "Aplicativos, jogos e ferramentas para Windows com requisitos técnicos, histórico de versões e downloads reais.",
      },
      { property: "og:title", content: "DVX Store — Seu mundo digital em um só lugar" },
      {
        property: "og:description",
        content: "Descubra aplicativos, jogos e ferramentas selecionados para Windows.",
      },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const { data, isLoading } = useHomeData();

  return (
    <>
      <Hero items={data.featured} />

      <AppSection
        eyebrow="Curadoria"
        title="Destaques da DVX Store"
        description="Itens escolhidos pela curadoria técnica da loja."
        action={{ to: "/catalogo", search: { sort: "top" }, label: "Ver catálogo" }}
        items={data.featured}
        isLoading={isLoading}
        empty={{
          icon: Sparkles,
          title: "Nenhum destaque publicado ainda",
          description:
            "Marque aplicativos e jogos como destaque no painel administrativo para que eles apareçam aqui.",
          action: { to: "/catalogo", label: "Explorar catálogo" },
        }}
      />

      <AppSection
        eyebrow="Windows"
        title="Aplicativos populares"
        description="Programas mais baixados da loja, ordenados por downloads registrados."
        action={{ to: "/apps", label: "Todos os aplicativos" }}
        items={data.apps}
        isLoading={isLoading}
        empty={{
          icon: MonitorDown,
          title: "Nenhum aplicativo cadastrado",
          description:
            "Quando os primeiros aplicativos forem publicados, eles aparecem aqui ordenados por downloads.",
          action: { to: "/catalogo", label: "Ver catálogo" },
        }}
      />

      <AppSection
        eyebrow="Jogos"
        title="Jogos populares"
        description="Aventura, sobrevivência, simulação, estratégia, ação, indie e casual."
        action={{ to: "/jogos", label: "Todos os jogos" }}
        items={data.games}
        isLoading={isLoading}
        empty={{
          icon: Gamepad2,
          title: "Nenhum jogo publicado",
          description:
            "A área de jogos usa o mesmo sistema de fichas técnicas, capturas e requisitos mínimos.",
          action: { to: "/categorias", label: "Ver categorias" },
        }}
      />

      <AppSection
        eyebrow="Recém-chegados"
        title="Lançamentos recentes"
        description="Os últimos itens adicionados ao catálogo."
        action={{ to: "/catalogo", search: { sort: "newest" }, label: "Ver novidades" }}
        items={data.newest}
        isLoading={isLoading}
        empty={{
          icon: PackageSearch,
          title: "A loja está estreando",
          description: "Os primeiros lançamentos da DVX Store vão aparecer nesta seção.",
          action: { to: "/catalogo", label: "Explorar catálogo" },
        }}
      />

      <AppSection
        eyebrow="Manutenção"
        title="Atualizados recentemente"
        description="Itens que receberam nova versão ou revisão de ficha técnica."
        action={{ to: "/catalogo", search: { sort: "updated" }, label: "Ver todos" }}
        items={data.updated}
        isLoading={isLoading}
        empty={{
          icon: RefreshCw,
          title: "Sem atualizações registradas",
          description: "Cada nova versão publicada pelo administrador move o item para esta lista.",
          action: { to: "/catalogo", label: "Ver catálogo" },
        }}
      />

      <CategoryStrip categories={data.categories} isLoading={isLoading} />
      <CollectionsSection />
      <NewsSection announcements={data.announcements} />
    </>
  );
}