export const site = {
  name: "MBS Ventures",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://kunaldsoni.github.io/mbsventures.in",
  description:
    "MBS Ventures is the group behind thirteen operating companies across business and workforce services, financial services, infrastructure, food and hospitality, and education — operating across India, the USA and Australia.",
  /**
   * Contact details have not been supplied yet. Fill these in to render them in
   * the contact page and footer. Nothing is shown while a value is null.
   */
  contact: {
    email: null as string | null,
    phone: null as string | null,
    address: null as string | null,
  },
};

export const nav = {
  primary: [
    { label: "Portfolio", href: "/portfolio", menu: "portfolio" as const },
    { label: "Companies", href: "/portfolio", menu: "companies" as const },
    { label: "Group", href: "/group", menu: "group" as const },
    { label: "Insights", href: "/insights" },
  ],
  group: [
    { label: "About the group", href: "/group", note: "Structure and approach" },
    { label: "Footprint", href: "/group#footprint", note: "India, USA, Australia" },
    { label: "Chronicle", href: "/insights", note: "Two decades, year by year" },
  ],
};
