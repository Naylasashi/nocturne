import { cn } from "@/lib/utils";

export const surface =
  "rounded-[1.75rem] border border-hairline/80 bg-panel/95 shadow-soft";

export const surfaceMuted =
  "rounded-[1.5rem] border border-hairline/70 bg-forest/80";

export const inputClass =
  "w-full rounded-xl border border-hairline bg-panel-raised/90 px-4 py-3 text-sm text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] outline-none transition placeholder:text-muted/80 focus:border-steel focus:ring-4 focus:ring-steel/15 disabled:cursor-not-allowed disabled:bg-forest disabled:text-disabled";

export const labelClass =
  "mb-2 block text-[11px] font-medium uppercase tracking-[0.16em] text-secondary";

export const hintClass = "mt-1.5 text-xs leading-relaxed text-muted";

export const errorClass = "mt-1.5 text-xs font-medium text-danger";

export const eyebrowClass =
  "text-[11px] font-medium uppercase tracking-[0.28em] text-sage";

export const buttonBase =
  "inline-flex items-center justify-center gap-2 rounded-full text-sm font-medium transition duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-steel/20 disabled:cursor-not-allowed disabled:opacity-55";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "ghost"
  | "danger"
  | "light";

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "border border-night/10 bg-night text-ivory shadow-[0_14px_34px_-22px_rgba(65,76,75,0.55)] hover:-translate-y-0.5 hover:bg-night-soft",
  secondary:
    "border border-hairline bg-panel text-ink hover:-translate-y-0.5 hover:border-steel/40 hover:bg-forest",
  ghost: "text-secondary hover:bg-forest hover:text-ink",
  danger:
    "border border-danger/25 bg-danger/8 text-danger hover:bg-danger/12",
  light:
    "border border-ivory/35 bg-ivory/14 text-ivory backdrop-blur-sm hover:bg-ivory/22",
};

const BUTTON_SIZES = {
  sm: "px-3.5 py-2 text-xs",
  md: "px-5 py-2.5",
  lg: "px-6 py-3 text-[15px]",
} as const;

export function buttonClass(
  variant: ButtonVariant = "primary",
  size: "sm" | "md" | "lg" = "md",
  className?: string,
) {
  return cn(buttonBase, BUTTON_VARIANTS[variant], BUTTON_SIZES[size], className);
}

export const cardHover =
  "transition duration-500 hover:-translate-y-1 hover:border-steel/35 hover:shadow-lift";
