import { BookOpen, Mail, type LucideIcon } from "lucide-react";
import type { Dictionary } from "@/lib/i18n/en";

export type NavChild = {
  label: string;
  href: string;
  description: string;
  icon: LucideIcon;
};

export type NavItem = {
  label: string;
  // unused when `children` is present (the item becomes a mega-menu button,
  // not a link); kept required only to keep the type simple.
  href: string;
  children?: NavChild[];
};

export const navItems = ({ nav }: Dictionary): NavItem[] => [
  { label: nav.trade, href: "/trade" },
  // Planned, not available: /futures says so.
  { label: nav.futures, href: "/futures" },
  { label: nav.exchange, href: "/exchange" },
  { label: nav.assets, href: "/assets" },
  { label: nav.profile, href: "/profile" },
  // Cashback is a selling point for issuing companies; it will get its own
  // issuer-facing page, outside the main nav.
  {
    label: nav.about,
    href: "#",
    children: [
      {
        label: nav.docsLabel,
        href: "/docs",
        description: nav.docsDescription,
        icon: BookOpen,
      },
      {
        label: nav.contactLabel,
        href: "/contact",
        description: nav.contactDescription,
        icon: Mail,
      },
    ],
  },
];
