export const site = {
  name: "MBS Ventures",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://mbsventures.in",
  description:
    "MBS Ventures is the group behind thirteen operating companies across business and workforce services, financial services, infrastructure, food and hospitality, and education — operating across India, the USA and Australia.",
  /**
   * Contact details, rendered on the contact page and footer; a null value is hidden.
   * Set them here or with NEXT_PUBLIC_CONTACT_EMAIL / _PHONE / _ADDRESS at build time.
   * `inbox` is where every contact-form enquiry goes (Hemendra Sinh). With no
   * NEXT_PUBLIC_CONTACT_ENDPOINT, the form opens the visitor's email app addressed to it.
   */
  contact: {
    inbox: "hemendra@mbsindia.net",
    email: (process.env.NEXT_PUBLIC_CONTACT_EMAIL || null) as string | null,
    phone: (process.env.NEXT_PUBLIC_CONTACT_PHONE || null) as string | null,
    address: (process.env.NEXT_PUBLIC_CONTACT_ADDRESS || null) as string | null,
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
    { label: "Chronicle", href: "/insights", note: "Two decades, year by year" },
  ],
};
