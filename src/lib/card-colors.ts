export const CARD_SOLID_COLORS = [
  { key: "default", label: "Default" },
  { key: "red", label: "Red" },
  { key: "orange", label: "Orange" },
  { key: "yellow", label: "Yellow" },
  { key: "green", label: "Green" },
  { key: "teal", label: "Teal" },
  { key: "cyan", label: "Cyan" },
  { key: "blue", label: "Blue" },
  { key: "purple", label: "Purple" },
  { key: "pink", label: "Pink" },
  { key: "brown", label: "Brown" },
] as const;

export const CARD_BACKGROUNDS = [
  { key: "bg:abstract", label: "Abstract", image: "/theme_background/abstract.webp" },
  { key: "bg:camp", label: "Camp", image: "/theme_background/camp.webp" },
  { key: "bg:city", label: "City", image: "/theme_background/city.webp" },
  { key: "bg:day", label: "Day", image: "/theme_background/day.webp" },
  { key: "bg:japan", label: "Japan", image: "/theme_background/japan.webp" },
  { key: "bg:keyboard", label: "Keyboard", image: "/theme_background/keyboard.webp" },
  { key: "bg:mountain", label: "Mountain", image: "/theme_background/mountain.webp" },
  { key: "bg:mountain_2", label: "Mountain 2", image: "/theme_background/mountain_2.webp" },
  { key: "bg:night_lamp", label: "Night Lamp", image: "/theme_background/night_lamp.webp" },
] as const;

export const CARD_COLORS = [...CARD_SOLID_COLORS, ...CARD_BACKGROUNDS] as const;

export type CardColor = (typeof CARD_COLORS)[number]["key"];

export const DEFAULT_CARD_COLOR: CardColor = "default";

const LEGACY_COLOR_CLASSES = new Map<string, string>([
  ["low", "bg-surface-container-low border border-outline-variant/60"],
  ["high", "bg-surface-container-high"],
  ["primary", "bg-primary-container/55"],
  ["secondary", "bg-secondary-container/65"],
  ["tertiary", "bg-tertiary-container/55"],
  ["slate", "bg-card-slate"],
  ["sky", "bg-card-sky"],
  ["sage", "bg-card-sage"],
  ["sand", "bg-card-sand"],
  ["peach", "bg-card-peach"],
  ["rose", "bg-card-rose"],
  ["lavender", "bg-card-lavender"],
]);

const ACTIVE_KEYS = new Set<string>(CARD_COLORS.map((color) => color.key));

export function isCardColor(value: unknown): value is CardColor {
  return typeof value === "string" && ACTIVE_KEYS.has(value);
}

export function getCardColorProps(color: string | null | undefined): {
  className: string;
  "data-color"?: string;
} {
  if (color && ACTIVE_KEYS.has(color) && color !== DEFAULT_CARD_COLOR) {
    return { className: "note-card", "data-color": color };
  }
  const legacy = color ? LEGACY_COLOR_CLASSES.get(color) : undefined;
  if (legacy) {
    return { className: legacy };
  }
  return { className: "note-card" };
}
