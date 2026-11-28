// Site-wide settings. Values marked TODO are placeholders taken from the
// brand-kit sample documents and must be confirmed before launch.

export const site = {
  name: "Alayah Production",
  url: "https://alayahproductions.com",
  tagline: "Sharia-compliant content that converts",
  description:
    "Alayah Production edits YouTube videos, reels and thumbnails for Muslim brands and creators: built to grow, and kept within Islamic guidelines.",
  // TODO: confirm real contact details (these come from the brand-kit sample letter)
  email: "info@alayahpro.com",
  phoneDisplay: "+92 123 456 7890",
  whatsapp: "921234567890",
  linkedin: "https://www.linkedin.com/",
  socials: [
    // TODO: real profile links
    { label: "YouTube", href: "https://www.youtube.com/" },
    { label: "Instagram", href: "https://www.instagram.com/" },
    { label: "LinkedIn", href: "https://www.linkedin.com/" },
  ],
  // TODO: YouTube ID of the services-page VSL once it is recorded
  vslYoutubeId: "" as string,
} as const;

export const nav = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
  { href: "/resources", label: "Resources" },
  { href: "/contact", label: "Contact" },
] as const;
