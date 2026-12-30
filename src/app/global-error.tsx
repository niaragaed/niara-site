"use client";

// Shown when the root layout itself crashes, in place of the whole document. By then the
// providers, the dictionary or globals.css may be what failed, so this file uses none of them:
// its copy and its colors are written here. The colors are the tokens of globals.css, and
// test/ui/global-error.test.ts fails if they differ. When the server is what crashed, Next.js
// sends an empty page and draws this one in the browser.
//
// A page that crashes inside a working layout shows error.tsx instead.
import { useEffect, useState } from "react";
import { NiaOrbIcon } from "@/components/ui/NiaOrbIcon";
import { ORB_WHATSAPP_URL } from "@/lib/landing/orb-link";

const COPY = [
  {
    lang: "en",
    title: "Niara could not be shown",
    text: "Something failed while loading the site. If you had just sent an order or a transaction, check it in /trade before you try again.",
    reload: "Reload the page",
    orb: "Talk to Nia-ORB on WhatsApp",
    comingSoon: "Nia-ORB on WhatsApp is coming soon.",
  },
  {
    lang: "pt-BR",
    title: "Não foi possível mostrar a Niara",
    text: "Algo falhou ao carregar o site. Se você tinha acabado de enviar uma ordem ou uma transação, confira em /trade antes de tentar de novo.",
    reload: "Recarregar a página",
    orb: "Falar com a Nia-ORB no WhatsApp",
    comingSoon: "A Nia-ORB no WhatsApp chega em breve.",
  },
] as const;

const both = (key: "reload" | "orb") => COPY.map((t) => t[key]).join(" / ");

// The CSP allows inline styles, never inline scripts (src/lib/security/csp.ts).
const STYLE = `
.ge-page { margin: 0; min-height: 100vh; background: #05070e; color: #a6b0c3; font: 16px/1.5 system-ui, sans-serif; }
.ge-main { box-sizing: border-box; max-width: 36rem; margin: 0 auto; padding: 4rem 1.5rem 7rem; }
.ge-main section { margin-bottom: 2rem; }
.ge-main h1 { margin: 0 0 .75rem; color: #f4f6fb; font-size: 1.75rem; font-weight: 600; line-height: 1.2; }
.ge-main p { margin: 0; }
.ge-page button { font: inherit; cursor: pointer; }
.ge-reload { min-height: 44px; padding: .625rem 1.25rem; border: 1px solid #1c2438; border-radius: 10px; background: #0a0e1a; color: #f4f6fb; }
.ge-reload:hover { border-color: #2e6bff; }
.ge-page :focus-visible { outline: 2px solid #38bdf8; outline-offset: 2px; }
.ge-orb { position: fixed; left: calc(1rem + env(safe-area-inset-left, 0px)); bottom: calc(1rem + env(safe-area-inset-bottom, 0px)); }
.ge-orb-button { box-sizing: border-box; display: flex; align-items: center; justify-content: center; width: 3rem; height: 3rem; padding: 0; border: 1px solid #1c2438; border-radius: 9999px; background: #111728; }
.ge-orb-button:hover { border-color: #38bdf8; }
.ge-orb-button svg { width: 70%; height: 70%; }
.ge-orb-panel { position: absolute; bottom: 100%; left: 0; width: 16rem; margin-bottom: .75rem; padding: .75rem; border: 1px solid #1c2438; border-radius: 10px; background: #111728; color: #f4f6fb; font-size: .875rem; }
.ge-orb-panel p { margin: 0; }
@media (min-width: 40rem) { .ge-orb-button { width: 3.5rem; height: 3.5rem; } }
@media print { .ge-orb { display: none; } }
`;

function OrbButton() {
  const [open, setOpen] = useState(false);
  const label = both("orb");
  if (ORB_WHATSAPP_URL) {
    return (
      <a className="ge-orb-button" href={ORB_WHATSAPP_URL} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}>
        <NiaOrbIcon />
      </a>
    );
  }
  return (
    <>
      {/* Always in the page, so a screen reader announces the text when it appears. */}
      <div role="status">
        {open && (
          <div className="ge-orb-panel">
            {COPY.map((t) => (
              <p key={t.lang} lang={t.lang}>{t.comingSoon}</p>
            ))}
          </div>
        )}
      </div>
      <button
        type="button"
        className="ge-orb-button"
        aria-label={label}
        title={label}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        onKeyDown={(event) => {
          if (event.key === "Escape") setOpen(false);
        }}
      >
        <NiaOrbIcon />
      </button>
    </>
  );
}

export default function GlobalError({ error }: { error: unknown }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <head>
        <title>Niara</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <style dangerouslySetInnerHTML={{ __html: STYLE }} />
      </head>
      <body className="ge-page">
        <main className="ge-main">
          {COPY.map((t) => (
            <section key={t.lang} lang={t.lang}>
              <h1>{t.title}</h1>
              <p>{t.text}</p>
            </section>
          ))}
          {/* A new document, not the `retry` of Next.js: that one renders the crashed layout again
              with the code and the data the browser already has. */}
          <button type="button" className="ge-reload" onClick={() => window.location.reload()}>
            {both("reload")}
          </button>
        </main>
        <div className="ge-orb" data-nia-orb>
          <OrbButton />
        </div>
      </body>
    </html>
  );
}
