import Link from "next/link";
import type { ComponentProps } from "react";

type Variant = "primary" | "secondary" | "ghost" | "whatsapp";
const base =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 py-3 text-[0.95rem] font-medium tracking-wide transition-colors duration-200 disabled:opacity-50 disabled:pointer-events-none";
const variants: Record<Variant, string> = {
  primary: "bg-plum text-cream hover:bg-ink",
  secondary: "border border-plum/40 text-plum hover:bg-blush/50",
  ghost: "text-plum hover:bg-blush/40",
  whatsapp: "bg-[#25603f] text-white hover:bg-[#1c4a31]",
};

export function buttonClass(variant: Variant = "primary", extra = "") {
  return `${base} ${variants[variant]} ${extra}`.trim();
}

export function ButtonLink({ variant = "primary", className = "", ...props }: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link {...props} className={buttonClass(variant, className)} />;
}

export function ExternalLink({ variant = "primary", className = "", ...props }: ComponentProps<"a"> & { variant?: Variant }) {
  return <a rel="noopener noreferrer" {...props} className={buttonClass(variant, className)} />;
}

export function Button({ variant = "primary", className = "", type = "button", ...props }: ComponentProps<"button"> & { variant?: Variant }) {
  return <button type={type} {...props} className={buttonClass(variant, className)} />;
}
