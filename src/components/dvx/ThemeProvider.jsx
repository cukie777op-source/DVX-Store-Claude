import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { DEFAULT_THEME, THEMES, getTheme } from "@/lib/themes";

const ThemeContext = createContext(null);

function readLocal(key, fallback) {
  if (typeof window === "undefined") return fallback;
  try {
    const value = window.localStorage.getItem(key);
    return value === null ? fallback : value;
  } catch {
    return fallback;
  }
}

function writeLocal(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* storage indisponível: o tema continua válido só nesta sessão */
  }
}

// Whoosh sintetizado localmente (WebAudio). Nunca toca sem interação do usuário.
function playWhoosh() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 1.1;
    filter.frequency.setValueAtTime(320, now);
    filter.frequency.exponentialRampToValueAtTime(2800, now + 0.34);
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(170, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.34);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.07, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.46);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.5);
    osc.onended = () => ctx.close();
  } catch {
    /* áudio bloqueado pelo navegador */
  }
}

export function ThemeProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const [themeId, setThemeId] = useState(DEFAULT_THEME);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [reducedEffects, setReducedEffects] = useState(false);
  const [sweepKey, setSweepKey] = useState(0);
  const hydrated = useRef(false);

  useEffect(() => {
    setThemeId(getTheme(readLocal("dvx:theme", DEFAULT_THEME)).id);
    setSoundEnabled(readLocal("dvx:sound", "1") === "1");
    setReducedEffects(readLocal("dvx:reduced", "0") === "1");
    hydrated.current = true;
  }, []);

  const profileTheme = user?.selected_theme;
  const profileSound = user?.sound_enabled;
  const profileReduced = user?.reduced_effects;

  useEffect(() => {
    if (!isAuthenticated || !user) return;
    if (profileTheme) setThemeId(getTheme(profileTheme).id);
    if (typeof profileSound === "boolean") setSoundEnabled(profileSound);
    if (typeof profileReduced === "boolean") setReducedEffects(profileReduced);
  }, [isAuthenticated, user?.id, profileTheme, profileSound, profileReduced]);

  useEffect(() => {
    const theme = getTheme(themeId);
    const root = document.documentElement;
    root.style.setProperty("--primary", theme.primary);
    root.style.setProperty("--ring", theme.primary);
    root.style.setProperty("--brand-2", theme.soft);
    root.style.setProperty("--brand-glow", theme.glow);
    root.style.setProperty("--theme-swatch", theme.swatch);
    root.dataset.theme = theme.id;
  }, [themeId]);

  const applyTheme = useCallback(
    (id) => {
      const next = getTheme(id);
      if (next.id === themeId) return;
      setSweepKey(Date.now());
      if (soundEnabled) playWhoosh();
      const root = document.documentElement;
      root.classList.add("theme-shift");
      window.setTimeout(() => root.classList.remove("theme-shift"), 700);
      setThemeId(next.id);
      writeLocal("dvx:theme", next.id);
      if (isAuthenticated) {
        base44.auth.updateMe({ selected_theme: next.id }).catch(() => {});
      }
    },
    [themeId, soundEnabled, isAuthenticated]
  );

  const toggleSound = useCallback(
    (value) => {
      const next = typeof value === "boolean" ? value : !soundEnabled;
      setSoundEnabled(next);
      writeLocal("dvx:sound", next ? "1" : "0");
      if (isAuthenticated) base44.auth.updateMe({ sound_enabled: next }).catch(() => {});
    },
    [soundEnabled, isAuthenticated]
  );

  const toggleReducedEffects = useCallback(
    (value) => {
      const next = typeof value === "boolean" ? value : !reducedEffects;
      setReducedEffects(next);
      writeLocal("dvx:reduced", next ? "1" : "0");
      if (isAuthenticated) base44.auth.updateMe({ reduced_effects: next }).catch(() => {});
    },
    [reducedEffects, isAuthenticated]
  );

  const value = useMemo(
    () => ({
      themeId,
      theme: getTheme(themeId),
      themes: THEMES,
      setTheme: applyTheme,
      soundEnabled,
      setSoundEnabled: toggleSound,
      playSound: () => soundEnabled && playWhoosh(),
      reducedEffects,
      setReducedEffects: toggleReducedEffects,
    }),
    [themeId, applyTheme, soundEnabled, toggleSound, reducedEffects, toggleReducedEffects]
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
      {sweepKey ? (
        <div
          key={sweepKey}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[90] overflow-hidden"
        >
          <div
            className="dvx-sweep-bar absolute inset-y-0 w-[22vw]"
            style={{
              backgroundImage:
                "linear-gradient(90deg, transparent, hsl(var(--primary) / 0.16) 30%, hsl(var(--primary) / 0.55) 50%, hsl(var(--primary) / 0.16) 70%, transparent)",
              filter: "blur(2px)",
            }}
          />
        </div>
      ) : null}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    return {
      themeId: DEFAULT_THEME,
      theme: getTheme(DEFAULT_THEME),
      themes: THEMES,
      setTheme: () => {},
      soundEnabled: false,
      setSoundEnabled: () => {},
      playSound: () => {},
      reducedEffects: false,
      setReducedEffects: () => {},
    };
  }
  return context;
}