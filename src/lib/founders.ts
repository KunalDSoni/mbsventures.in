/** Founders and leadership, as supplied by MBS Ventures. */
export type Founder = {
  slug: string;
  name: string;
  role: string;
  /** Short title for compact cards. */
  shortRole: string;
  focus: string[];
  bio: string[];
  initials: string;
  /** Headshot in /public/founders. */
  photo: string;
  tone: "green" | "black" | "blue" | "red";
};

export const founders: Founder[] = [
  {
    slug: "hemendrasinh-solanki",
    name: "Hemendra Sinh Solanki",
    role: "Founder, Modern Group",
    shortRole: "Founder, Modern Group",
    focus: ["Operations", "Backend infrastructure", "Corporate services"],
    bio: [
      "Founder of Modern Group (est. 2004), a 700-crore conglomerate spanning staffing to managed IT services. A hands-on operations expert instrumental in driving backend infrastructure.",
      "Under his leadership, Modern Group has become a major force in the corporate services industry. His expertise in backend operations management ensures a robust foundation for the new entity.",
    ],
    initials: "HS",
    photo: "/founders/hemendrasinh-solanki.jpg",
    tone: "blue",
  },
  {
    slug: "mahesh-ahuja",
    name: "Mahesh Ahuja",
    role: "Strategy, HR, Compliance, Technology, Banking Relationships, New Alliances",
    shortRole: "Strategy & alliances",
    focus: ["Strategy", "HR", "Compliance", "Technology", "Banking relationships", "New alliances"],
    bio: [
      "20+ years at Barclays, HSBC, and ICICI Bank. Excels in advisory roles with proven ability to drive success and cultivate high-performing teams.",
      "Expert in cost management (P&L), strategic visioning, innovation, and financial analysis. Mentors IoT startups at the Technology Innovation Hub (TIH) of IIT Bombay and acts as a brand strategist for fintech startups, guiding growth strategies, go-to-market initiatives, and fundraising.",
    ],
    initials: "MA",
    photo: "/founders/mahesh-ahuja.jpg",
    tone: "green",
  },
];
