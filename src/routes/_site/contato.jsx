import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { Loader2, Mail, MessageSquare } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import PageHeader from "@/components/dvx/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/_site/contato")({
  head: () => ({
    meta: [
      { title: "Contato — DVX Store" },
      {
        name: "description",
        content:
          "Fale com a equipe da DVX Store sobre cadastro de aplicativos, problemas de download ou sugestões para a loja.",
      },
    ],
  }),
  component: ContatoPage,
});

const TOPICS = [
  {
    title: "Publicar seu software",
    text: "Desenvolvedores podem enviar aplicativos e jogos para avaliação. Descreva o item, a versão e o público.",
  },
  {
    title: "Problemas com um download",
    text: "Arquivo corrompido, link indisponível ou versão errada? Use também o botão “Denunciar” na página do item.",
  },
  {
    title: "Sugestões e correções",
    text: "Informação incorreta na ficha, categoria que não existe ou ideia para a loja: escreva aqui.",
  },
];

function ContatoPage() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [error, setError] = useState("");

  const send = useMutation({
    mutationFn: async () =>
      base44.entities.ContactMessage.create({
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
      }),
    onSuccess: () => {
      toast.success("Mensagem enviada. Obrigado pelo contato!");
      setForm({ name: "", email: "", subject: "", message: "" });
    },
    onError: (err) => setError(err?.message || "Não foi possível enviar a mensagem."),
  });

  return (
    <div>
      <PageHeader
        eyebrow="Contato"
        title="Fale com a equipe da DVX."
        description="Respondemos em português. Se o assunto for um item específico, inclua o nome dele na mensagem."
      />

      <div className="mx-auto grid w-full max-w-[1400px] gap-8 px-4 pb-12 sm:px-6 lg:grid-cols-[1fr_1.2fr] lg:px-8">
        <div className="space-y-4">
          {TOPICS.map((topic) => (
            <article key={topic.title} className="rounded-2xl border border-border/80 bg-card/60 p-5">
              <h2 className="font-heading text-base font-semibold text-foreground">{topic.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{topic.text}</p>
            </article>
          ))}
          <div className="flex items-center gap-2 rounded-2xl border border-border/60 bg-secondary/30 px-4 py-3 text-xs text-muted-foreground">
            <Mail className="h-4 w-4 text-primary" aria-hidden="true" />
            Toda mensagem fica registrada para a administração da loja responder.
          </div>
        </div>

        <form
          className="space-y-4 rounded-2xl border border-border/80 bg-card/60 p-6"
          onSubmit={(event) => {
            event.preventDefault();
            setError("");
            if (!form.name.trim() || !form.email.includes("@") || form.message.trim().length < 10) {
              setError("Preencha nome, um e-mail válido e uma mensagem com pelo menos 10 caracteres.");
              return;
            }
            send.mutate();
          }}
        >
          <h2 className="flex items-center gap-2 font-heading text-lg font-semibold text-foreground">
            <MessageSquare className="h-4 w-4 text-primary" aria-hidden="true" />
            Enviar mensagem
          </h2>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="contact-name">Nome *</Label>
              <Input
                id="contact-name"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                className="mt-2"
                maxLength={80}
                required
              />
            </div>
            <div>
              <Label htmlFor="contact-email">E-mail *</Label>
              <Input
                id="contact-email"
                type="email"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
                className="mt-2"
                maxLength={120}
                required
              />
            </div>
          </div>

          <div>
            <Label htmlFor="contact-subject">Assunto</Label>
            <Input
              id="contact-subject"
              value={form.subject}
              onChange={(event) => setForm({ ...form, subject: event.target.value })}
              className="mt-2"
              maxLength={120}
            />
          </div>

          <div>
            <Label htmlFor="contact-message">Mensagem *</Label>
            <Textarea
              id="contact-message"
              value={form.message}
              onChange={(event) => setForm({ ...form, message: event.target.value })}
              className="mt-2"
              rows={6}
              maxLength={2000}
              required
            />
          </div>

          {error ? (
            <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          ) : null}

          <Button type="submit" disabled={send.isPending} className="w-full sm:w-auto">
            {send.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Enviar mensagem
          </Button>
        </form>
      </div>
    </div>
  );
}