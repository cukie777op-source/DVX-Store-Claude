import { Link } from "@tanstack/react-router";
import { ArrowRight, Boxes, Gamepad2, ShieldCheck, Sparkles, Terminal } from "lucide-react";
import { useRef, useState } from "react";
import { Image } from "@/components/ui/image";
import { useTheme } from "@/components/dvx/ThemeProvider";
import useHoverCapable from "@/lib/useHoverCapable";

const DECORATIVE = [
  { icon: Terminal, label: "Dev tools" },
  { icon: Gamepad2, label: "Games" },
  { icon: Boxes, label: "Utilitários" },
  { icon: ShieldCheck, label: "Segurança" },
];

const POSITIONS = [
  "left-[6%] top-[8%] h-24 w-24 sm:h-28 sm:w-28",
  "right-[8%] top-[2%] h-20 w-20 sm:h-24 sm:w-24",
  "right-[2%] top-[42%] h-28 w-28 sm:h-32 sm:w-32",
  "left-[10%] bottom-[10%] h-20 w-20 sm:h-24 sm:w-24",
  "right-[26%] bottom-[2%] h-16 w-16 sm:h-20 sm:w-20",
];

export default function Hero({ items = [] }) {
  const ref = useRef(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const { reducedEffects } = useTheme();
  const canHover = useHoverCapable();
  const parallax = canHover && !reducedEffects;

  function handleMove(event) {
    if (!parallax || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    setOffset({
      x: ((event.clientX - rect.left) / rect.width - 0.5) * 18,
      y: ((event.clientY - rect.top) / rect.height - 0.5) * 18,
    });
  }

  const showcase = items.slice(0, 5);

  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 80% 60% at 50% -10%, hsl(var(--primary) / 0.16), transparent 70%)",
        }}
      />
      <div className="mx-auto grid w-full max-w-[1400px] items-center gap-12 px-4 pb-16 pt-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:pb-24 lg:pt-24 xl:px-8">
        <div className="dvx-rise">
          <span className="dvx-chip">
            <Sparkles className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            Curadoria técnica para Windows
          </span>

          <h1 className="mt-6 font-heading text-[clamp(2.25rem,5.2vw,3.9rem)] font-bold leading-[1.05] text-foreground">
            Seu próximo aplicativo <span className="dvx-gradient-text">começa aqui.</span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Descubra aplicativos, jogos e ferramentas selecionados para transformar sua
            experiência digital.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link to="/catalogo" className="dvx-btn-primary">
              Explorar catálogo
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link to="/catalogo" search={{ sort: "newest" }} className="dvx-btn-ghost">
              Ver novidades
            </Link>
          </div>

          <dl className="mt-10 flex flex-wrap gap-x-8 gap-y-4 border-t border-border/70 pt-6 text-sm">
            <div>
              <dt className="text-[11px] uppercase tracking-widest text-muted-foreground">Versões</dt>
              <dd className="mt-1 font-heading font-semibold text-foreground">Histórico completo</dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-widest text-muted-foreground">Downloads</dt>
              <dd className="mt-1 font-heading font-semibold text-foreground">Contagem real</dd>
            </div>
            <div>
              <dt className="text-[11px] uppercase tracking-widest text-muted-foreground">Fichas</dt>
              <dd className="mt-1 font-heading font-semibold text-foreground">Requisitos técnicos</dd>
            </div>
          </dl>
        </div>

        <div
          ref={ref}
          onMouseMove={handleMove}
          onMouseLeave={() => setOffset({ x: 0, y: 0 })}
          className="relative mx-auto hidden aspect-square w-full max-w-[440px] sm:block"
          aria-hidden="true"
        >
          <div
            className="absolute inset-[12%] rounded-full opacity-70 blur-2xl"
            style={{
              backgroundImage:
                "radial-gradient(circle, hsl(var(--primary) / 0.35), transparent 70%)",
            }}
          />
          <div className="absolute inset-[8%] rounded-[2rem] border border-border/60" />
          <div className="absolute inset-[20%] rounded-[1.6rem] border border-border/40" />

          {(showcase.length ? showcase : DECORATIVE).map((entry, index) => {
            const position = POSITIONS[index % POSITIONS.length];
            const Icon = entry.icon;
            return (
              <div
                key={(entry.slug || entry.label || index) + index}
                className={`dvx-float absolute ${position}`}
                style={{
                  animationDelay: `${index * 0.7}s`,
                  transform: `translate3d(${offset.x * (index + 1) * 0.22}px, ${
                    offset.y * (index + 1) * 0.22
                  }px, 0)`,
                  transition: "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
              >
                <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-2xl border border-border/80 bg-card/90 p-3 shadow-[0_20px_50px_-30px_hsl(var(--primary)/0.9)] backdrop-blur-sm">
                  {entry.icon_url ? (
                    <Image
                      src={entry.icon_url}
                      alt=""
                      fittingType="fit"
                      className="h-full w-full object-contain"
                      loading="lazy"
                    />
                  ) : Icon ? (
                    <Icon className="h-1/2 w-1/2 text-primary/90" />
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}