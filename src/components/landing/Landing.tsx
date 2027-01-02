import { getDict } from "@/lib/i18n/server";
import { productUrl } from "@/lib/site-links";
import { DISCOVER_ID, Hero } from "./Hero";
import { MotionToggle } from "./MotionToggle";
import { ProductSection } from "./ProductSection";
import { SpaceBackdrop } from "./SpaceBackdrop";
import { StaticSky } from "./StaticSky";

/** The landing page. SpaceBackdrop draws behind everything in this element. */
export async function Landing() {
  const { sections } = (await getDict()).landing;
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
          aside={
            <div className="relative mx-auto w-full max-w-[42svh] lg:max-w-[min(38rem,78svh)]">
              {/* The globe is drawn here by the scene. The text beside it says what it shows. */}
              <div data-scene-slot aria-hidden="true" className="aspect-square w-full" />
              <div className="absolute bottom-0 right-0 hidden in-data-spins:block">
                <MotionToggle className="rounded-md border border-border" />
              </div>
            </div>
          }
        />
        <ProductSection id="sme" copy={sections.sme} href={productUrl("smes")} />
        <ProductSection id="wallet" copy={sections.wallet} href={productUrl("wallet")} />
        <ProductSection id="register" copy={sections.register} href={productUrl("register")} />
      </div>
    </div>
  );
}
