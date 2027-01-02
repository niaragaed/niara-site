import type { Dictionary } from "@/lib/i18n/en";
import { getDict } from "@/lib/i18n/server";

type ProfileSection = {
  id: string;
  label: string;
};

const sectionsOf = ({ nav }: Dictionary["profile"]): ProfileSection[] => [
  { id: "personal-data", label: nav.personalData },
  { id: "investor-profile", label: nav.investorProfile },
  { id: "wallet", label: nav.wallet },
];

export async function ProfileNav() {
  const dict = await getDict();
  const sections = sectionsOf(dict.profile);
  return (
    <>
      {/* Desktop: sidebar sticky */}
      <nav
        aria-label={dict.profile.sectionsAriaLabel}
        className="hidden shrink-0 lg:sticky lg:top-24 lg:block lg:w-56"
      >
        <ul className="flex flex-col gap-1">
          {sections.map((section) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className="block border-l-2 border-border py-1.5 pl-4 text-sm text-text-secondary transition-colors hover:border-accent-blue hover:text-text-primary"
              >
                {section.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* Mobile: horizontally scrollable tabs */}
      <div
        role="tablist"
        aria-label={dict.profile.sectionsAriaLabel}
        className="-mx-4 flex gap-1 overflow-x-auto border-b border-border px-4 pb-px lg:hidden"
      >
        {sections.map((section) => (
          <a
            key={section.id}
            href={`#${section.id}`}
            role="tab"
            className="shrink-0 whitespace-nowrap border-b-2 border-transparent px-2 py-2 text-xs sm:px-3 font-medium text-text-secondary transition-colors hover:border-accent-blue hover:text-text-primary"
          >
            {section.label}
          </a>
        ))}
      </div>
    </>
  );
}
