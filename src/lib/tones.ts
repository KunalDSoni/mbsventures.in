import type { SectorId } from "./data";

/** Site colour of each sector: companies menu and the line-up on the AI page. */
export const tones: Record<SectorId, string> = {
  business: "var(--lb-blue)",
  finance: "var(--lb-black)",
  infrastructure: "var(--lb-red)",
  food: "var(--sq-green)",
  education: "#8f7f67",
};
