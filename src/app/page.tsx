import { Hero } from "@/components/cs/Hero";
import { StatsLoop } from "@/components/cs/StatsLoop";
import { Panels } from "@/components/cs/Panels";
import { Story } from "@/components/cs/Story";
import { Platform } from "@/components/cs/Platform";
import { Showcase } from "@/components/cs/Showcase";
import { Regions } from "@/components/cs/Regions";
import { GetInTouch } from "@/components/cs/GetInTouch";

/** Section order follows the reference homepage, top to bottom. */
export default function Home() {
  return (
    <div className="cs-home">
      <Hero />
      <StatsLoop />
      <Panels />
      <Story />
      <Platform />
      <Showcase />
      <Regions />
      <GetInTouch />
    </div>
  );
}
