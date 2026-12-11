/**
 * MBS Ventures — verified group data.
 *
 * Source of truth: the incorporation register supplied by MBS Ventures
 * (_ref/company.jpeg). Every figure on the website is derived from this
 * file. Do not add numbers, claims or companies that are not in the register.
 *
 * Editorial normalisation applied to the register (spelling only):
 *  - "correspondence", "maintenance", "Maharashtra", "Uttar Pradesh"
 *  - "Badohi" -> "Bhadohi"
 */

export type SectorId = "business" | "finance" | "infrastructure" | "food" | "education";

export type Company = {
  slug: string;
  name: string;
  /** Short name used in large display type */
  short: string;
  business: string;
  regions: string;
  year: number;
  sector: SectorId;
  international?: boolean;
  /** Brought into the group by acquisition rather than incorporated by it. `year` stays the incorporation year. */
  acquired?: boolean;
  /** Public website, as supplied by MBS Ventures. */
  website?: string;
  /** Logo taken from the company's own website, served from /public. */
  logo?: string;
};

export type Sector = {
  id: SectorId;
  index: string;
  name: string;
  /** One factual line describing what the group's companies in this sector do. */
  summary: string;
  hue: string;
};

export const sectors: Sector[] = [
  {
    id: "business",
    index: "01",
    name: "Business & Workforce Services",
    summary:
      "Payroll management, corporate services, marketing, HR technology and knowledge process outsourcing.",
    hue: "#5B63FF",
  },
  {
    id: "finance",
    index: "02",
    name: "Financial Services",
    summary: "Banking correspondence, foreign exchange services and microlending.",
    hue: "#8C7CFF",
  },
  {
    id: "infrastructure",
    index: "03",
    name: "Infrastructure & Turnkey",
    summary: "Repairs, maintenance and turnkey project delivery.",
    hue: "#3FA9F5",
  },
  {
    id: "food",
    index: "04",
    name: "Food & Hospitality",
    summary: "Milk products processing, hotels and restaurants.",
    hue: "#FF8A3D",
  },
  {
    id: "education",
    index: "05",
    name: "Education",
    summary: "Education academies.",
    hue: "#E6B85C",
  },
];

export const companies: Company[] = [
  {
    slug: "modern-business-solutions",
    name: "Modern Business Solutions",
    short: "Modern Business Solutions",
    business: "Payroll management",
    regions: "Pan India",
    year: 2004,
    sector: "business",
    website: "https://mbsindia.net/",
    logo: "/logos/mbs.png",
  },
  {
    slug: "brittman-india",
    name: "Brittman India Private Limited",
    short: "Brittman India",
    business: "Corporate services",
    regions: "Gujarat, Madhya Pradesh, Rajasthan",
    year: 2011,
    sector: "business",
    website: "http://www.brittman.com/",
    logo: "/logos/brittman.png",
  },
  {
    slug: "mbs-india",
    name: "MBS India Private Limited",
    short: "MBS India",
    business: "Marketing & payroll services",
    regions: "Pan India",
    year: 2017,
    sector: "business",
    website: "https://mbsindia.net/",
    logo: "/logos/mbs.png",
  },
  {
    slug: "capitalplus-finsales",
    name: "Capitalplus Finsales I Private Limited",
    short: "Capitalplus Finsales",
    business: "Banking correspondence",
    regions: "Pan India",
    year: 2017,
    sector: "finance",
    website: "http://capitalplusonline.in/",
    logo: "/logos/capitalplus.png",
  },
  {
    slug: "finwave-forex",
    name: "Finwave Forex Private Limited",
    short: "Finwave Forex",
    business: "Forex services",
    regions: "Ahmedabad, Gujarat",
    year: 2014,
    sector: "finance",
    website: "http://finwaveforex.com/",
    logo: "/logos/finwave.png",
  },
  {
    slug: "moderns-milk-and-agro",
    name: "Modern's Milk and Agro Products (I) Private Limited",
    short: "Modern's Milk & Agro",
    business: "Milk products processing",
    regions: "Bhadohi, Uttar Pradesh",
    year: 2017,
    sector: "food",
    website: "http://modernsmilk.com/",
    logo: "/logos/moderns-milk.png",
  },
  {
    slug: "rapid-loan-india",
    name: "Rapid Loan India Private Limited",
    short: "Rapid Loan India",
    business: "Microlending",
    regions: "Southern India",
    year: 2017,
    sector: "finance",
    acquired: true,
    website: "https://rapidloans.ai/",
    logo: "/logos/rapid-loans.svg",
  },
  {
    slug: "access-point-india",
    name: "Access Point India Limited",
    short: "Access Point India",
    business: "Repairs, maintenance & turnkey solutions",
    regions: "West, Central & North India",
    year: 2008,
    sector: "infrastructure",
    website: "https://accesspoint.co.in/",
    logo: "/logos/access-point.png",
  },
  {
    slug: "diligenceos-global",
    name: "Diligenceos Global Private Limited",
    short: "Diligenceos Global",
    business: "KPO services",
    regions: "USA, Australia",
    year: 2020,
    sector: "business",
    international: true,
    website: "https://dosacc.com/",
    logo: "/logos/diligenceos.svg",
  },
  {
    slug: "workex-solutions",
    name: "Workex Solutions and Services Private Limited",
    short: "Workex Solutions",
    business: "HR-tech",
    regions: "Pan India",
    year: 2018,
    sector: "business",
    acquired: true,
    website: "https://workex.jobs/",
  },
  {
    slug: "study-circle-hub",
    name: "Study Circle Hub Private Limited",
    short: "Study Circle Hub",
    business: "Education academies",
    regions: "Mumbai, Maharashtra",
    year: 2023,
    sector: "education",
    acquired: true,
    website: "https://www.edunationacademy.co.in/",
    logo: "/logos/edunation.jpg",
  },
  {
    slug: "akshantree-foods",
    name: "Akshantree Foods",
    short: "Akshantree Foods",
    business: "Hotels & restaurants",
    regions: "Sanand, Gujarat",
    year: 2024,
    sector: "food",
  },
  {
    slug: "veda-global-infratech",
    name: "Veda Global Infratech Pvt Ltd",
    short: "Veda Global Infratech",
    business: "Turnkey solutions",
    regions: "Ahmedabad, Jaipur, Delhi",
    year: 2024,
    sector: "infrastructure",
    website: "https://vedastudio.co.in/",
    logo: "/logos/veda.png",
  },
];

/** Companies ordered by year of incorporation (stable for equal years). */
export const companiesByYear = [...companies].sort((a, b) => a.year - b.year);

export const sectorById = Object.fromEntries(sectors.map((s) => [s.id, s])) as Record<
  SectorId,
  Sector
>;

/** Bare host for display, e.g. "mbsindia.net". */
export const siteHost = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

export const companiesInSector = (id: SectorId) => companies.filter((c) => c.sector === id);

const firstYear = Math.min(...companies.map((c) => c.year));
const latestYear = Math.max(...companies.map((c) => c.year));

/** All derived directly from the register. */
export const stats = [
  { value: companies.length, label: "Operating companies", suffix: "" },
  { value: sectors.length, label: "Sectors", suffix: "" },
  { value: firstYear, label: "First incorporation", suffix: "", isYear: true },
  { value: 3, label: "Countries of operation", suffix: "", note: "India, USA, Australia" },
] as const;

export const facts = { firstYear, latestYear, count: companies.length };

/** Incorporations grouped by year — the backbone of the Chronicle. */
export const chronicle = Array.from(new Set(companiesByYear.map((c) => c.year))).map((year) => ({
  year,
  companies: companiesByYear.filter((c) => c.year === year),
}));

/** Locations named in the register, with coordinates for the footprint globe. */
export const locations = [
  { name: "Ahmedabad", region: "Gujarat", lat: 23.02, lon: 72.57 },
  { name: "Sanand", region: "Gujarat", lat: 22.99, lon: 72.38, hideLabel: true },
  { name: "Mumbai", region: "Maharashtra", lat: 19.08, lon: 72.88 },
  { name: "Jaipur", region: "Rajasthan", lat: 26.91, lon: 75.79 },
  { name: "Delhi", region: "NCR", lat: 28.61, lon: 77.21 },
  { name: "Bhadohi", region: "Uttar Pradesh", lat: 25.4, lon: 82.57 },
  { name: "Southern India", region: "", lat: 13.0, lon: 77.6 },
  { name: "USA", region: "", lat: 39.5, lon: -98.35, international: true },
  { name: "Australia", region: "", lat: -25.27, lon: 133.78, international: true },
] as const;
