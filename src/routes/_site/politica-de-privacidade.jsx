import { createFileRoute } from "@tanstack/react-router";
import LegalDocument from "@/components/dvx/LegalDocument";

export const Route = createFileRoute("/_site/politica-de-privacidade")({
  head: () => ({
    meta: [
      { title: "Política de privacidade — DVX Store" },
      {
        name: "description",
        content:
          "Como a DVX Store coleta, usa e protege os dados de contas, downloads, avaliações e mensagens de contato.",
      },
    ],
  }),
  component: PoliticaPage,
});

const SECTIONS = [
  {
    heading: "1. Quais dados coletamos",
    paragraphs: [
      "Coletamos apenas o necessário para a loja funcionar: dados da sua conta, atividade de downloads, favoritos, avaliações e mensagens enviadas pelo formulário de contato.",
    ],
    list: [
      "Conta: nome, e-mail e, se você preencher, nome de usuário, biografia e imagens de perfil e banner.",
      "Uso da loja: itens baixados, data do download, favoritos e avaliações publicadas.",
      "Contato: nome, e-mail, assunto e texto da mensagem enviada pelo formulário.",
    ],
  },
  {
    heading: "2. Para que usamos esses dados",
    paragraphs: [
      "Usamos os dados para autenticar seu acesso, exibir seu histórico, calcular a nota dos itens, moderar avaliações e responder mensagens. Não vendemos dados pessoais e não usamos o conteúdo das suas avaliações para publicidade.",
    ],
  },
  {
    heading: "3. Armazenamento e segurança",
    paragraphs: [
      "Os dados ficam armazenados na infraestrutura da plataforma que hospeda a DVX Store. O acesso a cada registro é controlado por regras de permissão: um usuário vê apenas os próprios favoritos, downloads e avaliações, e somente administradores acessam denúncias, mensagens de contato e dados de moderação.",
    ],
  },
  {
    heading: "4. Imagens enviadas",
    paragraphs: [
      "Fotos de perfil, banners e arquivos cadastrados por administradores são enviados ao armazenamento da plataforma e podem ser acessados por link público. Não envie documentos pessoais nessas imagens.",
    ],
  },
  {
    heading: "5. Seus direitos",
    paragraphs: [
      "Você pode editar os dados do seu perfil a qualquer momento, remover suas avaliações e seus favoritos, e solicitar a exclusão da conta pelo canal de contato. Atendemos pedidos de acesso, correção e exclusão conforme a LGPD (Brasil) e o RGPD (Portugal).",
    ],
  },
  {
    heading: "6. Cookies e sessão",
    paragraphs: [
      "Usamos apenas o armazenamento necessário para manter sua sessão autenticada e lembrar preferências de interface, como o tema escolhido. Não utilizamos cookies de publicidade.",
    ],
  },
  {
    heading: "7. Contato",
    paragraphs: [
      "Dúvidas sobre privacidade podem ser enviadas pela página de contato. Respondemos em português, no prazo possível para a equipe da loja.",
    ],
  },
];

function PoliticaPage() {
  return (
    <LegalDocument
      eyebrow="Legal"
      title="Política de privacidade"
      updated="27 de dezembro de 2026"
      intro="Esta política explica quais dados a DVX Store guarda, por que guarda e como você pode gerenciá-los."
      sections={SECTIONS}
    />
  );
}