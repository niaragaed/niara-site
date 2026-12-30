import Image from "next/image";
import Link from "next/link";
import { NAV_ITEMS, type NavChild, type NavItem } from "./nav-items";
import { en } from "@/lib/i18n/en";

export function Footer() {
  return (
    <footer className="border-t border-border bg-bg-base">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-12 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-center gap-2">
          <Image
            src="/niara-mark.png"
            alt="Niara"
            width={29}
            height={24}
            className="h-6 w-auto"
          />
          <span className="font-display text-lg tracking-widest text-text-primary">
            NIARA
          </span>
        </div>

        <nav aria-label={en.nav.footerAriaLabel}>
          <ul className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-x-8">
            {/* items with a submenu (About) become plain links here: no
                dropdown in the footer, just the direct children */}
            {NAV_ITEMS.flatMap((item): (NavChild | NavItem)[] => item.children ?? [item]).map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-text-secondary transition-colors hover:text-text-primary"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {/* Room for the floating Nia-ORB under the last line, where the page has no free margin. */}
      <div className="border-t border-border px-6 pb-(--orb-room) pt-6 min-[82rem]:pb-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 text-xs text-text-secondary sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-2xl">{en.common.disclaimer}</p>
          <p className="whitespace-nowrap">{en.common.copyright}</p>
        </div>
      </div>
    </footer>
  );
}
