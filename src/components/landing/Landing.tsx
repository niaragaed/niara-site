import { SupportedNetworks } from "@/components/SupportedNetworks";
import { DISCOVER_ID, Hero } from "./Hero";
import { SpaceBackdrop } from "./SpaceBackdrop";
import { StaticSky } from "./StaticSky";

/** The landing page. SpaceBackdrop draws behind everything in this element. */
export function Landing() {
  return (
    <div>
      <StaticSky />
      <SpaceBackdrop />
      <Hero />
      <div id={DISCOVER_ID} className="scroll-mt-16">
        <SupportedNetworks />
      </div>
    </div>
  );
}
