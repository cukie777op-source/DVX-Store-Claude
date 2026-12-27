import { useRef, useState } from "react";
import { Image } from "@/components/ui/image";
import { useTheme } from "@/components/dvx/ThemeProvider";
import useHoverCapable from "@/lib/useHoverCapable";

// Banner com inclinação 3D discreta — sem iluminação forte, para rodar bem em máquinas modestas.
export default function ProfileBanner({ url, children }) {
  const ref = useRef(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const { reducedEffects } = useTheme();
  const canHover = useHoverCapable();
  const active = canHover && !reducedEffects;

  function handleMove(event) {
    if (!active || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 4, ry: px * 5 });
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
      className="relative overflow-hidden rounded-3xl border border-border/70"
      style={{ perspective: "1200px" }}
    >
      <div
        className="relative h-44 w-full transition-transform duration-500 sm:h-60"
        style={{ transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(1.03)` }}
      >
        {url ? (
          <Image src={url} alt="Banner do perfil" fittingType="fill" className="h-full w-full object-cover" />
        ) : (
          <div
            aria-hidden="true"
            className="h-full w-full"
            style={{
              backgroundImage:
                "radial-gradient(ellipse 80% 120% at 15% 0%, hsl(var(--primary) / 0.35), transparent 65%), linear-gradient(120deg, hsl(var(--card)), hsl(var(--background)))",
            }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
      </div>
      {children}
    </div>
  );
}