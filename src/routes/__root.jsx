import { HeadContent, Outlet, Scripts, createRootRoute } from "@tanstack/react-router";
import { DefaultCatchBoundary } from "@/components/DefaultCatchBoundary";
import { NotFound } from "@/components/NotFound";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/lib/AuthContext";
import DVXInteractiveParticleField from "@/components/dvx/DVXInteractiveParticleField";
import { ThemeProvider } from "@/components/dvx/ThemeProvider";
import { Base44Scripts } from "base44:document";
import appCss from "@/index.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "DVX Store — Seu mundo digital em um só lugar" },
      {
        name: "description",
        content:
          "DVX Store: aplicativos, jogos e ferramentas para Windows com fichas técnicas completas, histórico de versões e downloads reais.",
      },
      { name: "theme-color", content: "#080B12" },
      { name: "google-site-verification", content: "BfXI1sMNtiK4pHFzPU_9kadGSd12BHg--aURC0LMGas" },
      { property: "og:site_name", content: "DVX Store" },
      { property: "og:type", content: "website" },
      { property: "og:title", content: "DVX Store — Seu mundo digital em um só lugar" },
      {
        property: "og:description",
        content: "Aplicativos, jogos e ferramentas para Windows, selecionados com critério técnico.",
      },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800&family=Inter:wght@300;400;500;600;700&display=swap",
      },
    ],
  }),
  errorComponent: DefaultCatchBoundary,
  notFoundComponent: () => <NotFound />,
  shellComponent: RootDocument,
  component: RootComponent,
});

function RootComponent() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <DVXInteractiveParticleField />
        <Outlet />
        <Toaster position="top-center" />
      </ThemeProvider>
    </AuthProvider>
  );
}

// The document. There is no index.html: the server renders <html> from here.
function RootDocument({ children }) {
  return (
    <html lang="pt-BR" className="dark">
      <head>
        <HeadContent />
      </head>
      {/* data-react-root: the builder's preview bridge looks for #root and falls back to this. */}
      <body data-react-root="true" className="bg-background">
        {children}
        <Base44Scripts />
        <Scripts />
      </body>
    </html>
  );
}