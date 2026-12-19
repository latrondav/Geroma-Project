/**
 * All business details shown on the site live here.
 * Items marked TODO(confirm) were carried over from the old site and still need
 * to be checked with Geroma before launch: see "Content to confirm" in README.md.
 */
export const SITE = {
  name: "Geroma Limited",
  shortName: "Geroma",
  strapline: "International Clearing & Freight Forwarders",
  tagline: "Your Tax Defender",
  description:
    "Geroma Limited is an international clearing and freight forwarding company with its head office at Malaba and branches at border points across Uganda and in Mombasa, Kenya. Customs clearance, freight forwarding, cargo transport and tax consultancy.",
  founded: 2005, // TODO(confirm): history says 2005; the Executive Director joined in 2012.
  // TODO(confirm): shown as a watermark on the company letterhead (Dec 2026).
  aeo: true,

  // Head office at Malaba confirmed by Mr. Francis Otyama (Dec 2026).
  address: {
    line1: "Plot 122, Gelle Building",
    city: "Malaba",
    country: "Uganda",
    postal: "P.O. Box 10606, Kampala, Uganda",
    mapQuery: "Malaba, Uganda", // TODO(confirm): exact pin for Gelle Building
  },
  // From the company letterhead (Dec 2026). The first email/phone is the main one.
  emails: ["fotyama@geromalogistics.com", "fotyama@yahoo.co.uk"],
  phones: ["+256 782 642 882", "+256 777 734 159", "+254 720 971 599"],
  // Set to a full international number without "+" or spaces (e.g. "256782642882") to show WhatsApp buttons.
  whatsapp: "",
  hours: "", // e.g. "Mon–Fri 8:00–17:30, Sat 9:00–13:00"
  // Add real profile URLs to show icons in the footer. Empty values are hidden.
  social: { facebook: "", linkedin: "", x: "", instagram: "" },
};

/** Branch offices, from the company letterhead (Dec 2026). */
export const BRANCHES = [
  { name: "Malaba", country: "Uganda", note: "Head office" },
  { name: "Busia", country: "Uganda" },
  { name: "Mutukula", country: "Uganda" },
  { name: "Elegu", country: "Uganda" },
  { name: "Oraba", country: "Uganda" },
  { name: "Mpondwe", country: "Uganda" },
  { name: "Katuna", country: "Uganda" },
  { name: "Entebbe", country: "Uganda" },
  { name: "Jinja", country: "Uganda" },
  { name: "Mombasa", country: "Kenya" },
];

export const NAV = [
  { href: "/", label: "Home" },
  { href: "/about/", label: "About" },
  { href: "/services/", label: "Services" },
  { href: "/team/", label: "Team" },
  { href: "/hs-codes/", label: "HS Codes" },
  { href: "/tax-estimator/", label: "Tax Estimator" },
  { href: "/contact/", label: "Contact" },
];

export const SERVICES = [
  {
    id: "customs-clearance",
    icon: "customs",
    title: "Customs clearance",
    summary: "Imports and exports cleared through Uganda Revenue Authority procedures, correctly declared and on time.",
    points: [
      "Classification of goods and preparation of customs entries",
      "Assessment and payment of duties and taxes",
      "Follow-up with URA until goods are released",
    ],
  },
  {
    id: "freight-forwarding",
    icon: "ship",
    title: "Freight forwarding",
    summary: "Coordination of your cargo from origin to Kampala by sea, air and road, with documentation handled for you.",
    points: [
      "Shipping documentation and consolidation",
      "Liaison with shipping lines, airlines and transit agents",
    ],
  },
  {
    id: "cargo-transport",
    icon: "truck",
    title: "Cargo transportation",
    summary: "Reliable delivery of cleared goods to your warehouse, site or shop, securely and on schedule.",
    points: ["Container and loose cargo delivery", "Delivery planning and updates", "Door-to-door coordination"],
  },
  {
    id: "tax-consultancy",
    icon: "calc",
    title: "Tax consultancy",
    summary: "Expert advice on duties, tariff classification and compliance so you know your costs before goods arrive.",
    points: [
      "Tariff classification (HS codes) and duty rates",
      "Pre-import tax estimates for goods and motor vehicles",
      "Guidance on exemptions, valuation and compliance",
    ],
  },
  {
    id: "declaration-training",
    icon: "teach",
    title: "Tax declaration training",
    summary: "Practical training for businesses and staff on customs and tax declaration procedures.",
    points: ["Customs procedures and documentation", "Declaration processes on URA systems", "Tailored to your team's needs"],
  },
];

/**
 * Team. `photo` is a filename in src/assets/team/ (leave empty to show initials).
 */
export const TEAM = [
  {
    name: "Otyama Francis",
    role: "Executive Director",
    photo: "",
    lead: true,
    bio: [
      "Francis joined Geroma in 2012 after more than a decade with the Uganda Revenue Authority (URA). As Acting Supervisor at Malaba Border from June 2009 to November 2011 he helped implement the One Stop Border Post and 24-hour operations to speed up cargo clearance, and developed new customs processes for the station.",
      "He retired voluntarily from Customs after over ten years in the collection area and more than a year in the Tariff Technical Unit at Customs head office. He has since held international assignments developing training curricula for Customs master trainers and training Customs officers and agents across the East African Community.",
    ],
  },
  {
    name: "Otyama Rachel",
    role: "Director",
    photo: "",
    bio: ["Rachel guides the company's direction and growth, with a focus on identifying opportunities that create value for clients and the team."],
  },
  {
    name: "Kadama Elijah Andrew",
    role: "Manager",
    photo: "Elijah1.jpg",
    bio: ["Elijah manages day-to-day operations, coordinating the team to deliver clearances accurately and on time."],
  },
  { name: "Alele Ronald", role: "Customs Declarant", photo: "Alele1.jpg" },
  { name: "Anena Sonia", role: "Customs Declarant", photo: "Sonia2.jpg" },
  { name: "Owachgiu Osbert", role: "Customs Declarant", photo: "" },
  { name: "Wambuka Emmanuel", role: "Customs Declarant", photo: "Emma1.jpg" },
  { name: "Latim Ronnie David", role: "IT Support & Consultant", photo: "Ronnie1.jpg" },
];

export const DECLARANT_BLURB =
  "Our customs declarants prepare and lodge declarations, check documents for accuracy and compliance, and follow each consignment through to release.";

/** Partner logos in src/assets/partners/. TODO(confirm): only COSCO's logo survived from the old site. */
export const PARTNERS = [{ name: "COSCO Shipping", logo: "cosco.png" }];
