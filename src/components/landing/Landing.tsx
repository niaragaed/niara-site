import { en } from "@/lib/i18n/en";
import { productUrl } from "@/lib/site-links";
import { DISCOVER_ID, Hero } from "./Hero";
import { ProductSection } from "./ProductSection";
import { SpaceBackdrop } from "./SpaceBackdrop";
import { StaticSky } from "./StaticSky";

const { sections } = en.landing;

/** The landing page. SpaceBackdrop draws behind everything in this element. */
export function Landing() {
  return (
    <div>
      <StaticSky />
      <SpaceBackdrop />
      <Hero />
      <div id={DISCOVER_ID}>
        <ProductSection
          id="exchange"
          copy={sections.exchange}
          href="/trade"
          // The globe is drawn here by the scene. The text beside it says what it shows.
          aside={<div data-scene-slot aria-hidden="true" className="mx-auto aspect-square w-full max-w-[42svh] lg:max-w-[min(38rem,78svh)]" />}
        />
        <ProductSection id="sme" copy={sections.sme} href={productUrl("smes")} />
        <ProductSection id="wallet" copy={sections.wallet} href={productUrl("wallet")} />
        <ProductSection id="register" copy={sections.register} href={productUrl("register")} />
      </div>
    </div>
  );
}
