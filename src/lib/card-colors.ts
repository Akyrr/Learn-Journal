export const CARD_COLORS = [
  {
    key: "default",
    label: "Default",
    className: "bg-surface-container",
    swatchClassName: "bg-surface-container",
  },
  {
    key: "slate",
    label: "Slate",
    className: "bg-card-slate",
    swatchClassName: "bg-card-slate",
  },
  {
    key: "sky",
    label: "Sky",
    className: "bg-card-sky",
    swatchClassName: "bg-card-sky",
  },
  {
    key: "teal",
    label: "Teal",
    className: "bg-card-teal",
    swatchClassName: "bg-card-teal",
  },
  {
    key: "sage",
    label: "Sage",
    className: "bg-card-sage",
    swatchClassName: "bg-card-sage",
  },
  {
    key: "sand",
    label: "Sand",
    className: "bg-card-sand",
    swatchClassName: "bg-card-sand",
  },
  {
    key: "peach",
    label: "Peach",
    className: "bg-card-peach",
    swatchClassName: "bg-card-peach",
  },
  {
    key: "rose",
    label: "Rose",
    className: "bg-card-rose",
    swatchClassName: "bg-card-rose",
  },
  {
    key: "lavender",
    label: "Lavender",
    className: "bg-card-lavender",
    swatchClassName: "bg-card-lavender",
  },
] as const;

export type CardColor = (typeof CARD_COLORS)[number]["key"];

export const DEFAULT_CARD_COLOR: CardColor = "default";

const CARD_COLOR_MAP = new Map<string, string>([
  ...CARD_COLORS.map((color) => [color.key, color.className] as const),
  // Backwards compatibility for earlier neutral-only keys
  ["low", "bg-surface-container-low border border-outline-variant/60"],
  ["high", "bg-surface-container-high"],
  ["primary", "bg-primary-container/55"],
  ["secondary", "bg-secondary-container/65"],
  ["tertiary", "bg-tertiary-container/55"],
]);

export function isCardColor(value: unknown): value is CardColor {
  return typeof value === "string" && CARD_COLORS.some((color) => color.key === value);
}

export function getCardColorClass(color: string | null | undefined): string {
  return (color ? CARD_COLOR_MAP.get(color) : undefined) ?? CARD_COLORS[0].className;
}
