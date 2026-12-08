import { Hero } from "@/components/sections/home/Hero";
import { Gateways } from "@/components/sections/home/Gateways";
import { Narrative, Interlude } from "@/components/sections/home/Narrative";
import { FocusAreas } from "@/components/sections/home/FocusAreas";
import { LetterZoom } from "@/components/sections/home/LetterZoom";
import { PortfolioIndex } from "@/components/sections/home/PortfolioIndex";
import { Footprint } from "@/components/sections/home/Footprint";
import { ChronicleTeaser } from "@/components/sections/home/ChronicleTeaser";
import { ContactCta } from "@/components/sections/ContactCta";

export default function Home() {
  return (
    <>
      <Hero />
      <Gateways />
      <Narrative />
      <Interlude />
      <FocusAreas />
      <LetterZoom />
      <PortfolioIndex />
      <Footprint />
      <ChronicleTeaser />
      <ContactCta />
    </>
  );
}
