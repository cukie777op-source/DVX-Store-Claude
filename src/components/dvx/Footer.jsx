import { Link } from "@tanstack/react-router";
import Logo from "@/components/dvx/Logo";
import { useTheme } from "@/components/dvx/ThemeProvider";
import { cn } from "@/lib/utils";

const COLUMNS = [
  {
    title: "Catálogo",
    links: [
      { to: "/apps", label: "Aplicativos" },
      { to: "/jogos", label: "Jogos" },
      { to: "/categorias", label: "Categorias" },
      { to: "/catalogo", label: "Catálogo completo" },
    ],
  },
  {
    title: "DVX",
    links: [
      { to: "/sobre", label: "Sobre a DVX" },
      { to: "/contato", label: "Contato" },
      { to: "/favoritos", label: "Meus favoritos" },
    ],
  },
  {
    title: "Legal",
    links: [
      { to: "/politica-de-privacidade", label: "Política de privacidade" },
      { to: "/termos-de-uso", label: "Termos de uso" },
    ],
  },
];

export default function Footer() {
  const { themes, themeId, setTheme } = useTheme();

  return (
    <footer className="relative z-10 mt-24 border-t border-border/80 bg-background/70 backdrop-blur-sm">
      <div className="mx-auto w-full max-w-[1400px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <Logo size={38} />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              Seu mundo digital em um só lugar. Curadoria técnica de aplicativos, jogos e
              ferramentas para Windows.
            </p>
            <div className="mt-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Tema da interface
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {themes.map((theme) => (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setTheme(theme.id)}
                    aria-label={`Tema ${theme.name}`}
                    aria-pressed={themeId === theme.id}
                    title={theme.name}
                    className={cn(
                      "h-7 w-7 rounded-full border-2 transition-transform hover:scale-110",
                      themeId === theme.id ? "border-foreground" : "border-transparent"
                    )}
                    style={{ backgroundColor: theme.swatch }}
                  />
                ))}
              </div>
            </div>
          </div>

          {COLUMNS.map((column) => (
            <div key={column.title}>
              <p className="text-sm font-semibold text-foreground">{column.title}</p>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.to + link.label}>
                    <Link
                      to={link.to}
                      className="text-sm text-muted-foreground transition-colors hover:text-primary"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-border/70 pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} DVX Store. Todos os direitos reservados.</p>
          <p className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground/70">
            Seu mundo digital em um só lugar
          </p>
        </div>
      </div>
    </footer>
  );
}