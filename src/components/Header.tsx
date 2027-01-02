"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown, ExternalLink, Menu, X } from "lucide-react";
import { LanguageSwitch } from "./LanguageSwitch";
import { navItems } from "./nav-items";
import { NavDropdown } from "./NavDropdown";
import { useDict } from "@/context/LanguageContext";
import { CREATE_ACCOUNT_URL, EXTERNAL_PRODUCTS } from "@/lib/site-links";

export function Header() {
  const dict = useDict();
  const items = navItems(dict);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileAccordionOpen, setMobileAccordionOpen] = useState<string | null>(null);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 8);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function closeMobileMenu() {
    setMobileOpen(false);
    setMobileAccordionOpen(null);
  }

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors ${
        scrolled
          ? "border-border bg-bg-surface/80 backdrop-blur"
          : "border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2">
          <Image
            src="/niara-mark.png"
            alt="Niara"
            width={36}
            height={30}
            priority
            className="h-[30px] w-auto"
          />
          <span className="font-display text-lg tracking-widest text-text-primary">
            NIARA
          </span>
        </Link>

        <nav aria-label={dict.nav.mainAriaLabel} className={`hidden nav:block ${CREATE_ACCOUNT_URL ? "" : "ml-auto mr-8"}`}>
          <ul className="flex items-center gap-6 min-[72rem]:gap-8">
            {items.map((item) =>
              item.children ? (
                <li key={item.label}>
                  <NavDropdown item={item} />
                </li>
              ) : (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-sm text-text-secondary transition-colors hover:text-text-primary"
                  >
                    {item.label}
                  </Link>
                </li>
              ),
            )}
            {EXTERNAL_PRODUCTS.map((p) => (
              <li key={p.key}>
                <a
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sm text-text-muted transition-colors hover:text-text-primary"
                >
                  {dict.nav[p.key]}
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  <span className="sr-only">{dict.nav.externalHint}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-4">
          <LanguageSwitch />

          {CREATE_ACCOUNT_URL && (
            <a
              href={CREATE_ACCOUNT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden rounded-md bg-gradient-primary px-4 py-2 text-sm font-medium text-text-primary nav:inline-block"
            >
              {dict.common.createAccount}
              <span className="sr-only"> {dict.nav.externalHint}</span>
            </a>
          )}

          <button
            type="button"
            aria-label={mobileOpen ? dict.nav.closeMenu : dict.nav.openMenu}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((open) => !open)}
            className="text-text-primary nav:hidden"
          >
            {mobileOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label={dict.nav.mobileAriaLabel}
          className="border-t border-border bg-bg-surface px-6 py-4 nav:hidden"
        >
          <ul className="flex flex-col gap-4">
            {items.map((item) => {
              if (!item.children) {
                return (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      onClick={closeMobileMenu}
                      className="text-sm text-text-secondary hover:text-text-primary"
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              }

              const isAccordionOpen = mobileAccordionOpen === item.label;
              return (
                <li key={item.label}>
                  <button
                    type="button"
                    aria-expanded={isAccordionOpen}
                    onClick={() =>
                      setMobileAccordionOpen((current) =>
                        current === item.label ? null : item.label,
                      )
                    }
                    className="flex w-full items-center justify-between text-sm text-text-secondary hover:text-text-primary"
                  >
                    {item.label}
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${isAccordionOpen ? "rotate-180" : ""}`}
                      aria-hidden="true"
                    />
                  </button>
                  {isAccordionOpen && (
                    <ul className="mt-3 flex flex-col gap-3 border-l border-border pl-4">
                      {item.children.map((child) => {
                        const Icon = child.icon;
                        return (
                          <li key={child.href}>
                            <Link
                              href={child.href}
                              onClick={closeMobileMenu}
                              className="flex items-start gap-3"
                            >
                              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-bg-elevated text-text-secondary">
                                <Icon className="h-4 w-4" aria-hidden="true" />
                              </span>
                              <span>
                                <span className="block text-sm text-text-primary">
                                  {child.label}
                                </span>
                                <span className="block text-xs text-text-muted">
                                  {child.description}
                                </span>
                              </span>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              );
            })}
            {EXTERNAL_PRODUCTS.length > 0 && (
              <li className="border-t border-border pt-4">
                <span className="mb-3 block text-xs uppercase tracking-wide text-text-muted">{dict.nav.otherProducts}</span>
                <ul className="flex flex-col gap-3">
                  {EXTERNAL_PRODUCTS.map((p) => (
                    <li key={p.key}>
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={closeMobileMenu}
                        className="inline-flex items-center gap-1 text-sm text-text-secondary hover:text-text-primary"
                      >
                        {dict.nav[p.key]}
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        <span className="sr-only">{dict.nav.externalHint}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </li>
            )}
            {CREATE_ACCOUNT_URL && (
              <li>
                <a
                  href={CREATE_ACCOUNT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={closeMobileMenu}
                  className="inline-block rounded-md bg-gradient-primary px-4 py-2 text-sm font-medium text-text-primary"
                >
                  {dict.common.createAccount}
                  <span className="sr-only"> {dict.nav.externalHint}</span>
                </a>
              </li>
            )}
            <li className="flex items-center justify-between border-t border-border pt-4">
              <span className="text-xs uppercase tracking-wide text-text-muted">{dict.nav.language}</span>
              <LanguageSwitch />
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
