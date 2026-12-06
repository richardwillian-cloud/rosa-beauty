"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState, type KeyboardEvent } from "react";
import { ScheduleButton } from "./ScheduleButton";
import { CloseIcon, MenuIcon } from "./icons";
import { NAV_LINKS } from "./nav";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const toggleRef = useRef<HTMLButtonElement>(null);

  const isCurrent = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));

  function onKeyDown(e: KeyboardEvent<HTMLElement>) {
    if (e.key === "Escape" && open) {
      setOpen(false);
      toggleRef.current?.focus();
    }
  }

  return (
    <header onKeyDown={onKeyDown} className="sticky top-0 z-40 border-b border-line bg-cream/95 backdrop-blur supports-[backdrop-filter]:bg-cream/85">
      <div className="mx-auto flex h-[4.5rem] w-full max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link href="/" className="flex min-h-11 flex-col justify-center leading-none" aria-label="Rosa Beauty Concept, página inicial" onClick={() => setOpen(false)}>
          <span className="font-serif text-[1.55rem] font-medium tracking-tight text-ink">Rosa Beauty Concept</span>
          <span className="mt-1 text-[0.78rem] tracking-[0.08em] text-ink-soft">Studio Rosa Beauty</span>
        </Link>

        <nav aria-label="Principal" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={isCurrent(l.href) ? "page" : undefined}
              className={`relative inline-flex min-h-11 items-center px-3 text-[0.95rem] transition-colors hover:text-plum ${
                isCurrent(l.href) ? "text-plum after:absolute after:inset-x-3 after:bottom-2 after:h-px after:bg-gold" : "text-ink"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ScheduleButton className="!min-h-11 !px-5 !py-2 max-sm:hidden" />
          <button
            ref={toggleRef}
            type="button"
            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-line px-3 text-[0.95rem] text-ink hover:bg-blush/40 lg:hidden"
            aria-expanded={open}
            aria-controls="menu-mobile"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <CloseIcon className="size-5" /> : <MenuIcon className="size-5" />}
            <span>{open ? "Fechar" : "Menu"}</span>
          </button>
        </div>
      </div>

      <div id="menu-mobile" hidden={!open} className="border-t border-line bg-cream lg:hidden">
        <nav aria-label="Principal (celular)" className="mx-auto max-w-7xl px-5 pb-6 pt-2 sm:px-8">
          <ul>
            {NAV_LINKS.map((l) => (
              <li key={l.href} className="border-b border-line">
                <Link
                  href={l.href}
                  aria-current={isCurrent(l.href) ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className={`flex min-h-14 items-center font-serif text-[1.6rem] ${isCurrent(l.href) ? "text-plum" : "text-ink"}`}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <ScheduleButton className="mt-6 w-full" onClick={() => setOpen(false)} />
        </nav>
      </div>
    </header>
  );
}
