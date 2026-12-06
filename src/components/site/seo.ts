import type { Metadata } from "next";
import { IMAGES } from "@/content/images";
import { SALON } from "@/lib/salon";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

/** Metadados por página. O Open Graph precisa ser repetido porque substitui o do layout raiz. */
export function pageMetadata(opts: { title: string; description: string; path: string }): Metadata {
  const img = IMAGES.ogImage ?? IMAGES.hero;
  return {
    title: opts.title,
    description: opts.description,
    alternates: { canonical: opts.path },
    openGraph: {
      type: "website",
      locale: "pt_BR",
      siteName: SALON.name,
      title: `${opts.title} | ${SALON.name}`,
      description: opts.description,
      url: opts.path,
      images: [{ url: img.src, width: img.width, height: img.height, alt: img.alt }],
    },
  };
}
