// DVX Store — paletas de tema. Cada tema troca apenas os tokens de destaque,
// mantendo o fundo escuro e a legibilidade (WCAG AA) intactas.
export const THEMES = [
  {
    id: "abyss",
    name: "Abyss",
    description: "Azul profundo e preto",
    primary: "214 100% 55%",
    soft: "208 100% 58%",
    glow: "214 100% 60%",
    swatch: "#1677ff",
    particle: [41, 150, 255],
  },
  {
    id: "ocean",
    name: "Ocean",
    description: "Azul oceano",
    primary: "192 92% 46%",
    soft: "180 88% 52%",
    glow: "192 100% 56%",
    swatch: "#0aa5c4",
    particle: [45, 212, 235],
  },
  {
    id: "crimson",
    name: "Crimson",
    description: "Vermelho e preto",
    primary: "352 84% 56%",
    soft: "4 90% 62%",
    glow: "352 95% 62%",
    swatch: "#e6294b",
    particle: [244, 63, 94],
  },
  {
    id: "aurora",
    name: "Aurora",
    description: "Gradientes coloridos",
    primary: "272 82% 62%",
    soft: "196 90% 58%",
    glow: "272 90% 68%",
    swatch: "#a855f7",
    particle: [168, 85, 247],
  },
  {
    id: "flame",
    name: "Flame",
    description: "Laranja e vermelho",
    primary: "24 94% 55%",
    soft: "8 88% 58%",
    glow: "24 100% 60%",
    swatch: "#f97316",
    particle: [251, 146, 60],
  },
  {
    id: "gold",
    name: "Gold",
    description: "Dourado e preto",
    primary: "44 92% 52%",
    soft: "34 92% 58%",
    glow: "44 100% 60%",
    swatch: "#eab308",
    particle: [234, 179, 8],
  },
];

export const DEFAULT_THEME = "abyss";

export function getTheme(id) {
  return THEMES.find((theme) => theme.id === id) || THEMES[0];
}