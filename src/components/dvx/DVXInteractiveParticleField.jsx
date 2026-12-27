import { useEffect, useRef } from "react";
import { useTheme } from "@/components/dvx/ThemeProvider";

/**
 * DVXInteractiveParticleField
 * Grade organizada de pontos que reage ao ponteiro: brilho por proximidade,
 * deformação radial com retorno por mola, alongamento dos pontos e onda de
 * energia ao arrastar. Fica atrás de todo o conteúdo e nunca bloqueia cliques.
 */
export default function DVXInteractiveParticleField() {
  const canvasRef = useRef(null);
  const { theme, reducedEffects } = useTheme();
  const colorRef = useRef(theme.particle);

  useEffect(() => {
    colorRef.current = theme.particle;
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const prefersReduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const staticMode = reducedEffects || prefersReduced;

    let width = 0;
    let height = 0;
    let points = [];
    let trail = [];
    let raf = 0;
    let lastFrame = 0;
    let lastMove = 0;
    let resizeTimer = 0;

    const pointer = { x: -9999, y: -9999, active: false, down: false };

    const spacing = window.innerWidth < 768 ? 54 : 44;
    const radius = window.innerWidth < 768 ? 110 : 165;
    const maxPoints = window.innerWidth < 768 ? 420 : 1500;

    function build() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cols = Math.floor(width / spacing) + 1;
      const rows = Math.floor(height / spacing) + 1;
      const offsetX = (width - (cols - 1) * spacing) / 2;
      const offsetY = (height - (rows - 1) * spacing) / 2;

      points = [];
      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          if (points.length >= maxPoints) break;
          const x = offsetX + col * spacing;
          const y = offsetY + row * spacing;
          points.push({ x0: x, y0: y, x, y, vx: 0, vy: 0, energy: 0 });
        }
      }

      if (staticMode) drawStatic();
    }

    function drawStatic() {
      const [r, g, b] = colorRef.current;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = `rgba(${r},${g},${b},0.16)`;
      for (const point of points) {
        ctx.beginPath();
        ctx.arc(point.x0, point.y0, 1.15, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function frame(time) {
      raf = window.requestAnimationFrame(frame);
      const delta = lastFrame ? Math.min(34, time - lastFrame) : 16;
      lastFrame = time;
      const step = delta / 16;

      if (pointer.active && time - lastMove > 1400) pointer.active = false;

      if (pointer.down) trail.push({ x: pointer.x, y: pointer.y, t: time });
      if (trail.length) trail = trail.filter((entry) => time - entry.t < 650);
      if (trail.length > 16) trail = trail.slice(-16);

      const [cr, cg, cb] = colorRef.current;
      ctx.clearRect(0, 0, width, height);

      if (trail.length > 1) {
        for (const entry of trail) {
          const age = (time - entry.t) / 650;
          const size = 130 * (1 - age);
          if (size <= 2) continue;
          const gradient = ctx.createRadialGradient(entry.x, entry.y, 0, entry.x, entry.y, size);
          gradient.addColorStop(0, `rgba(${cr},${cg},${cb},${0.2 * (1 - age)})`);
          gradient.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.arc(entry.x, entry.y, size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      const push = pointer.down ? 0.19 : 0.055;

      for (const point of points) {
        let target = 0;

        if (pointer.active) {
          const dx = point.x0 - pointer.x;
          const dy = point.y0 - pointer.y;
          const distance = Math.hypot(dx, dy);
          if (distance < radius) {
            const force = 1 - distance / radius;
            target = force;
            const angle = Math.atan2(dy, dx);
            point.vx += Math.cos(angle) * force * push * (pointer.down ? 34 : 11) * step;
            point.vy += Math.sin(angle) * force * push * (pointer.down ? 34 : 11) * step;
          }
        }

        // mola de retorno à posição original
        point.vx += (point.x0 - point.x) * 0.048 * step;
        point.vy += (point.y0 - point.y) * 0.048 * step;
        point.vx *= 0.86;
        point.vy *= 0.86;
        point.x += point.vx * step;
        point.y += point.vy * step;
        point.energy += (target - point.energy) * 0.12;

        const alpha = 0.09 + point.energy * 0.82;
        const base = 1.05 + point.energy * 1.9;
        const stretch = 1 + Math.min(2.6, Math.hypot(point.vx, point.vy) * 0.22);

        ctx.fillStyle = `rgba(${cr},${cg},${cb},${alpha})`;
        ctx.beginPath();
        if (stretch > 1.12) {
          const angle = Math.atan2(point.vy, point.vx);
          ctx.ellipse(point.x, point.y, base * stretch, base / stretch, angle, 0, Math.PI * 2);
        } else {
          ctx.arc(point.x, point.y, base, 0, Math.PI * 2);
        }
        ctx.fill();

        if (point.energy > 0.4) {
          ctx.fillStyle = `rgba(${cr},${cg},${cb},${point.energy * 0.1})`;
          ctx.beginPath();
          ctx.arc(point.x, point.y, base * 4.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    function start() {
      if (raf || staticMode) return;
      lastFrame = 0;
      raf = window.requestAnimationFrame(frame);
    }

    function stop() {
      if (!raf) return;
      window.cancelAnimationFrame(raf);
      raf = 0;
    }

    function onPointerMove(event) {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
      lastMove = performance.now();
    }

    function onPointerDown(event) {
      if (event.button !== 0) return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
      pointer.down = true;
      lastMove = performance.now();
    }

    function onPointerUp() {
      pointer.down = false;
    }

    function onPointerLeave() {
      pointer.active = false;
      pointer.down = false;
    }

    function onResize() {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        build();
        if (staticMode) drawStatic();
      }, 180);
    }

    function onVisibility() {
      if (document.hidden) stop();
      else start();
    }

    build();
    start();

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerUp, { passive: true });
    window.addEventListener("blur", onPointerLeave);
    window.addEventListener("resize", onResize);
    document.addEventListener("mouseleave", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stop();
      window.clearTimeout(resizeTimer);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      window.removeEventListener("blur", onPointerLeave);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("mouseleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [reducedEffects]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}