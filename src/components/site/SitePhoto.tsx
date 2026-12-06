import Image from "next/image";
import type { SiteImage } from "@/content/images";

type Props = {
  image: SiteImage;
  sizes: string;
  priority?: boolean;
  /** Sem `ratio`, a foto aparece na proporção original (sem cortes). Com `ratio` (ex.: "4/5"), preenche a caixa com object-cover. */
  ratio?: string;
  /** object-position quando há corte. */
  position?: string;
  className?: string;
};

/** Foto do site: respeita a proporção real; se a imagem ainda não existe, mostra um espaço reservado discreto. */
export function SitePhoto({ image, sizes, priority, ratio, position = "center", className = "" }: Props) {
  if (!image) {
    return (
      <div
        role="img"
        aria-label="Foto em breve"
        className={`flex w-full items-center justify-center bg-blush/60 text-[0.95rem] text-ink-soft ${className}`}
        style={{ aspectRatio: ratio ?? "4/5" }}
      >
        <span className="font-serif text-xl italic">Foto em breve</span>
      </div>
    );
  }
  const common = {
    src: image.src,
    alt: image.alt,
    sizes,
    priority,
    placeholder: image.blur ? ("blur" as const) : ("empty" as const),
    blurDataURL: image.blur,
  };
  if (ratio) {
    return (
      <div className={`relative w-full overflow-hidden bg-blush/50 ${className}`} style={{ aspectRatio: ratio }}>
        <Image {...common} alt={image.alt} fill className="object-cover" style={{ objectPosition: position }} />
      </div>
    );
  }
  return <Image {...common} alt={image.alt} width={image.width} height={image.height} className={`block h-auto w-full bg-blush/50 ${className}`} />;
}

/** Foto com uma moldura dourada fina deslocada, eco das molduras das paredes do studio. */
export function FramedPhoto({ className = "", ...props }: Props) {
  return (
    <div className={`pb-3 pr-3 sm:pb-4 sm:pr-4 ${className}`}>
      <div className="relative">
        <div aria-hidden className="absolute inset-0 translate-x-3 translate-y-3 border border-gold/60 sm:translate-x-4 sm:translate-y-4" />
        <SitePhoto {...props} className="relative" />
      </div>
    </div>
  );
}
