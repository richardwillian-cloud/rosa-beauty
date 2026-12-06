"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import type { GalleryCategory } from "@/content/images";
import type { GalleryItem } from "@/server/catalog";
import { CATEGORY_LABELS, CATEGORY_ORDER } from "./gallery-labels";
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from "./icons";

const chip = "inline-flex min-h-11 items-center rounded-full border px-5 text-[0.95rem] transition-colors";

export function GalleryBrowser({ items }: { items: GalleryItem[] }) {
  const [filter, setFilter] = useState<GalleryCategory | "todas">("todas");
  const [index, setIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const categories = useMemo(() => CATEGORY_ORDER.filter((c) => items.some((i) => i.category === c)), [items]);
  const visible = useMemo(() => (filter === "todas" ? items : items.filter((i) => i.category === filter)), [items, filter]);
  const current = index !== null ? visible[index] : undefined;

  // Abre/fecha o <dialog> nativo: ele prende o foco, bloqueia o fundo e devolve o foco ao botão que abriu.
  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (index !== null && !d.open) d.showModal();
    if (index === null && d.open) d.close();
  }, [index]);

  const go = useCallback(
    (delta: number) => setIndex((i) => (i === null ? i : (i + delta + visible.length) % visible.length)),
    [visible.length],
  );

  function onKeyDown(e: KeyboardEvent<HTMLDialogElement>) {
    if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
  }

  const ratio = current?.width && current?.height ? current.width / current.height : 4 / 5;

  return (
    <div>
      {categories.length > 1 ? (
        <div role="group" aria-label="Filtrar por categoria" className="flex flex-wrap gap-2">
          {(["todas", ...categories] as const).map((c) => {
            const active = filter === c;
            return (
              <button
                key={c}
                type="button"
                aria-pressed={active}
                onClick={() => { setFilter(c); setIndex(null); }}
                className={`${chip} ${active ? "border-plum bg-plum text-cream" : "border-line text-ink hover:border-plum/50 hover:bg-blush/40"}`}
              >
                {c === "todas" ? "Todas" : CATEGORY_LABELS[c]}
              </button>
            );
          })}
        </div>
      ) : null}

      <p className="mt-6 text-[0.95rem] text-ink-soft" role="status">
        {visible.length === 1 ? "1 foto" : `${visible.length} fotos`}
        {filter !== "todas" ? ` em ${CATEGORY_LABELS[filter]}` : ""}
      </p>

      <ul className="mt-6 columns-2 gap-3 sm:gap-5 lg:columns-3">
        {visible.map((item, i) => (
          <li key={item.id} className="mb-3 break-inside-avoid sm:mb-5">
            <button
              type="button"
              onClick={() => setIndex(i)}
              aria-haspopup="dialog"
              className="group relative block w-full overflow-hidden bg-blush/50 text-left"
              aria-label={`Ampliar foto: ${item.title || item.alt}`}
            >
              {item.width && item.height ? (
                <Image src={item.src} alt={item.alt} width={item.width} height={item.height} loading="lazy" sizes="(min-width:1024px) 33vw, 50vw" className="block h-auto w-full transition-transform duration-500 group-hover:scale-[1.02]" />
              ) : (
                <div className="relative aspect-[4/5]">
                  <Image src={item.src} alt={item.alt} fill loading="lazy" sizes="(min-width:1024px) 33vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.02]" />
                </div>
              )}
              {item.title ? (
                <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-ink/55 px-3 py-2 text-[0.9rem] text-white">{item.title}</span>
              ) : null}
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        aria-label="Foto ampliada"
        onClose={() => setIndex(null)}
        onKeyDown={onKeyDown}
        onClick={(e) => { if (e.target === e.currentTarget) setIndex(null); }}
        className="fixed inset-0 m-0 h-dvh max-h-none w-dvw max-w-none bg-transparent p-0 backdrop:bg-ink/90"
      >
        {current ? (
          <div
            className="flex h-full w-full flex-col items-center justify-center gap-4 p-4"
            onClick={(e) => { if (e.target === e.currentTarget) setIndex(null); }}
          >
            <div className="relative" style={{ aspectRatio: ratio, height: "min(78dvh, 56rem)", maxWidth: "92vw" }}>
              <Image src={current.src} alt={current.alt} fill sizes="(min-width:1024px) 60vw, 92vw" className="object-contain" priority />
            </div>
            <p className="max-w-xl text-center text-[0.95rem] text-cream" aria-live="polite">
              {current.title ? `${current.title} · ` : ""}Foto {(index ?? 0) + 1} de {visible.length}
            </p>
            <div className="flex items-center gap-3">
              <button type="button" onClick={() => go(-1)} className="inline-flex size-12 items-center justify-center rounded-full border border-white/40 text-white hover:bg-white/15">
                <ChevronLeftIcon className="size-6" /><span className="sr-only">Foto anterior</span>
              </button>
              <button type="button" autoFocus onClick={() => setIndex(null)} className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/40 px-5 text-white hover:bg-white/15">
                <CloseIcon className="size-5" />Fechar
              </button>
              <button type="button" onClick={() => go(1)} className="inline-flex size-12 items-center justify-center rounded-full border border-white/40 text-white hover:bg-white/15">
                <ChevronRightIcon className="size-6" /><span className="sr-only">Próxima foto</span>
              </button>
            </div>
          </div>
        ) : null}
      </dialog>
    </div>
  );
}
