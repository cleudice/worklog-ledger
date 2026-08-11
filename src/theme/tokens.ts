import type { ActivityType, Theme } from "../types";

export interface ThemeTokens {
  bg: string;
  surface: string;
  surfaceAlt: string;
  surfaceHover: string;
  border: string;
  text: string;
  textMuted: string;
  textFaint: string;
  amber: string;
  amberText: string;
  teal: string;
  rose: string;
  roseText: string;
  violet: string;
  blue: string;
}

export const THEMES: Record<Theme, ThemeTokens> = {
  dark: {
    bg: "#10141C", surface: "#171C27", surfaceAlt: "#1D2330", surfaceHover: "#242B3A",
    border: "#262E3D", text: "#EDEAE2", textMuted: "#8A93A6", textFaint: "#5B6478",
    amber: "#D4A24C", amberText: "#191305", teal: "#4FB8AE", rose: "#E06C5C", roseText: "#1A0D0A",
    violet: "#9B8FD9", blue: "#7FA8D9",
  },
  light: {
    bg: "#F4F3F0", surface: "#FFFFFF", surfaceAlt: "#F7F5F0", surfaceHover: "#F0EFEA",
    border: "#E3E1DA", text: "#26221C", textMuted: "#79766E", textFaint: "#A9A599",
    amber: "#A5732A", amberText: "#FFFFFF", teal: "#2E8A81", rose: "#C1493A", roseText: "#FFFFFF",
    violet: "#6E62B8", blue: "#3E6FA0",
  },
};

/** Cada tipo de atividade mapeia pra uma chave de cor do tema — mantém a paleta coesa
 * em vez de cada componente inventar sua própria cor por tipo. */
export const TYPE_COLOR_KEY: Record<ActivityType, keyof ThemeTokens> = {
  dev: "amber",
  reuniao: "teal",
  bug: "rose",
  suporte: "violet",
  revisao: "blue",
};

export function typeColor(tokens: ThemeTokens, type: ActivityType): string {
  return tokens[TYPE_COLOR_KEY[type]];
}
