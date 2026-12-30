"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import type { LandingDictionary } from "@/lib/i18n/landing.types";

const BUTTON =
  "flex h-(--orb-size) w-(--orb-size) items-center justify-center rounded-full border border-border bg-bg-elevated shadow-lg transition-colors hover:border-accent-cyan focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-cyan";

/**
 * The floating Nia-ORB: a link to its WhatsApp chat, or, while there is no chat to open, a
 * button that says so. Mounted once, in the root layout. Its place and size are the --orb
 * variables of globals.css, which also keep room for it at the end of every page.
 *
 * z-9: menus and lists that open over the page (z-10 and up) and the header cover it, and the
 * wallet dialog is in the browser's top layer. `children` is the drawing, sent by the server.
 */
export function NiaOrbButton({ url, copy, children }: { url: string | null; copy: LandingDictionary["orb"]; children?: ReactNode }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    // So a screen reader reads the panel, and Tab goes on from it.
    panel.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  return (
    <div ref={root} data-nia-orb className="fixed bottom-(--orb-bottom) left-(--orb-left) z-9 print:hidden">
      {url ? (
        <a href={url} target="_blank" rel="noopener noreferrer" aria-label={copy.button} title={copy.button} className={BUTTON}>
          {children}
        </a>
      ) : (
        <>
          <button
            ref={button}
            type="button"
            aria-label={copy.button}
            title={copy.button}
            aria-expanded={open}
            aria-controls={open ? id : undefined}
            onClick={() => setOpen(!open)}
            className={BUTTON}
          >
            {children}
          </button>
          {open && (
            <div
              ref={panel}
              id={id}
              role="dialog"
              aria-labelledby={`${id}-text`}
              tabIndex={-1}
              className="absolute bottom-full left-0 mb-3 flex w-64 items-start gap-2 rounded-md border border-border bg-bg-elevated p-3 shadow-lg focus-visible:outline-2 focus-visible:outline-accent-cyan"
            >
              <p id={`${id}-text`} className="flex-1 text-sm text-text-primary">{copy.comingSoon}</p>
              <button
                type="button"
                aria-label={copy.close}
                onClick={() => {
                  setOpen(false);
                  button.current?.focus();
                }}
                className="-m-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-text-secondary hover:text-text-primary focus-visible:outline-2 focus-visible:outline-accent-cyan"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
