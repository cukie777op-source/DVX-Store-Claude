import { createFileRoute } from "@tanstack/react-router";
import LegalDocument from "@/components/dvx/LegalDocument";

export const Route = createFileRoute("/_site/termos-de-uso")({
  head: () => ({
    meta: [
      { title: "Termos de uso — DVX Store" },
      {
        name: "description",
        content:
          "Regras de uso da DVX Store: contas, downloads, avaliações, software de terceiros e responsabilidades.",
      },
    ],
  }),
  component: TermosPage,
});

const SECTIONS = [
  {
    heading: "1. Sobre a loja",
    paragraphs: [
      "A DVX Store é um catálogo de aplicativos, jogos e ferramentas para Windows. Parte do software é publicada pela própria DVX e parte por outros desenvolvedores; a origem é sempre indicada na ficha de cada item.",
    ],
  },
  {
    heading: "2. Sua conta",
    paragraphs: [
      "Você é responsável por manter a senha em segurança e pelas ações realizadas na sua conta. Informações falsas no cadastro podem levar ao bloqueio do acesso.",
    ],
  },
  {
    heading: "3. Downloads e licenças",
    paragraphs: [
      "O download de um item não transfere a propriedade do software. A licença de uso é definida pelo desenvolvedor que publica o item, e pode incluir condições próprias, inclusive de uso comercial.",
    ],
    list: [
      "Verifique os requisitos mínimos antes de instalar.",
      "Softwares de terceiros são distribuídos pelos respectivos desenvolvedores.",
      "A DVX Store pode remover itens do catálogo quando houver violação de direitos ou risco aos usuários.",
    ],
  },
  {
    heading: "4. Avaliações e denúncias",
    paragraphs: [
      "Avaliações passam por moderação antes de aparecer publicamente. Comentários ofensivos, spam, divulgação de links suspeitos ou conteúdo ilegal são removidos. Denúncias sobre malware, downloads quebrados ou direitos autorais são analisadas pela administração.",
    ],
  },
  {
    heading: "5. Uso aceitável",
    paragraphs: ["Ao usar a loja, você concorda em não:"],
    list: [
      "Tentar acessar áreas restritas ou dados de outros usuários.",
      "Sobrecarregar a plataforma com automações não autorizadas.",
      "Publicar conteúdo que viole direitos de terceiros.",
      "Usar a loja para distribuir malware ou software enganoso.",
    ],
  },
  {
    heading: "6. Limitação de responsabilidade",
    paragraphs: [
      "A DVX Store fornece informações técnicas e organiza o catálogo, mas não garante que um software de terceiros atenda a expectativas específicas nem se responsabiliza por danos decorrentes do uso de programas publicados por outros desenvolvedores.",
    ],
  },
  {
    heading: "7. Alterações destes termos",
    paragraphs: [
      "Estes termos podem ser atualizados para refletir mudanças na loja. A data de atualização no topo indica a versão vigente.",
    ],
  },
];

function TermosPage() {
  return (
    <LegalDocument
      eyebrow="Legal"
      title="Termos de uso"
      updated="27 de dezembro de 2026"
      intro="As regras para usar a DVX Store, baixar itens e publicar avaliações."
      sections={SECTIONS}
    />
  );
}