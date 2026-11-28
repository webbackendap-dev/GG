import * as t from "@/db/schema";

export type Field = {
  name: string; // column key, or "analysis.<key>" for the breakdown analysis lists
  label: string;
  type: "text" | "textarea" | "number" | "checkbox" | "select" | "lines" | "upload";
  required?: boolean;
  hint?: string;
  options?: { value: string; label: string }[];
  accept?: string; // upload: input accept attribute
  min?: number;
  max?: number;
};

export type Section = {
  key: string;
  label: string;
  singular: string;
  table: (typeof contentTables)[keyof typeof contentTables];
  idColumn: "id" | "slug";
  /** Columns shown in the list view. */
  list: string[];
  fields: Field[];
};

export const contentTables = {
  breakdowns: t.breakdowns,
  clients: t.clients,
  results: t.results,
  services: t.services,
  process: t.processSteps,
  faqs: t.faqs,
  resources: t.resources,
} as const;

const lines = (name: string, label: string): Field => ({
  name: `analysis.${name}`,
  label,
  type: "lines",
  required: true,
  hint: "One point per line.",
});

export const sections: Section[] = [
  {
    key: "breakdowns",
    label: "Viral reels",
    singular: "reel breakdown",
    table: t.breakdowns,
    idColumn: "slug",
    list: ["title", "niche", "views", "isPublished"],
    fields: [
      { name: "slug", label: "Web name", type: "text", required: true, hint: "Lowercase letters, numbers and dashes, e.g. ramadan-dates. Can't be changed later." },
      { name: "hook", label: "Hook (caption on the phone card)", type: "text", required: true },
      { name: "title", label: "Title", type: "text", required: true },
      { name: "niche", label: "Niche", type: "text", required: true, hint: "e.g. Halal food brand" },
      {
        name: "platform",
        label: "Platform",
        type: "select",
        required: true,
        options: ["Instagram Reel", "YouTube Short", "TikTok", "YouTube"].map((v) => ({ value: v, label: v })),
      },
      { name: "published", label: "Published", type: "text", required: true, hint: "e.g. Mar 2026" },
      { name: "length", label: "Length", type: "text", required: true, hint: "e.g. 0:41" },
      { name: "views", label: "Views", type: "text", required: true, hint: "e.g. 2.5M" },
      { name: "retention", label: "Retention %", type: "number", required: true, min: 0, max: 100 },
      { name: "shares", label: "Shares", type: "text", required: true, hint: "e.g. 38K" },
      {
        name: "poster",
        label: "Card background",
        type: "select",
        required: true,
        options: ["Dark glow", "Umber", "Cream", "Gold gradient"].map((label, i) => ({ value: String(i), label })),
      },
      {
        name: "videoUrl",
        label: "Preview video",
        type: "upload",
        accept: "video/mp4,video/webm",
        hint: "Short, muted MP4 with no music or instruments. Up to 40 MB.",
      },
      lines("hook", "Hook breakdown"),
      lines("whyViral", "Why it went viral"),
      lines("script", "Script structure"),
      lines("emotions", "Emotional triggers"),
      lines("visuals", "Visual breakdown"),
      lines("lessons", "Lessons for Muslim brands"),
      { name: "featured", label: "Show in the stats card on the home page", type: "checkbox" },
      { name: "isPublished", label: "Published on the site", type: "checkbox" },
    ],
  },
  {
    key: "clients",
    label: "Clients",
    singular: "client",
    table: t.clients,
    idColumn: "id",
    list: ["name"],
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "logoUrl", label: "Logo (optional)", type: "upload", accept: "image/png,image/webp,image/avif,image/jpeg" },
    ],
  },
  {
    key: "results",
    label: "Results",
    singular: "result",
    table: t.results,
    idColumn: "id",
    list: ["client", "metric", "toValue"],
    fields: [
      { name: "client", label: "Client", type: "text", required: true },
      { name: "metric", label: "What grew", type: "text", required: true, hint: "e.g. subscribers" },
      { name: "fromValue", label: "Before", type: "number", required: true, min: 0 },
      { name: "toValue", label: "After", type: "number", required: true, min: 0 },
      { name: "period", label: "Time frame", type: "text", required: true, hint: "e.g. in 5 months" },
    ],
  },
  {
    key: "services",
    label: "Services",
    singular: "service",
    table: t.services,
    idColumn: "id",
    list: ["name", "price"],
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "summary", label: "Summary", type: "textarea", required: true },
      { name: "price", label: "Price", type: "text", required: true, hint: "e.g. From Rs 15,000 per video" },
    ],
  },
  {
    key: "process",
    label: "Process steps",
    singular: "step",
    table: t.processSteps,
    idColumn: "id",
    list: ["title"],
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "body", label: "Description", type: "textarea", required: true },
    ],
  },
  {
    key: "faqs",
    label: "FAQs",
    singular: "question",
    table: t.faqs,
    idColumn: "id",
    list: ["q"],
    fields: [
      { name: "q", label: "Question", type: "text", required: true },
      { name: "a", label: "Answer", type: "textarea", required: true },
    ],
  },
  {
    key: "resources",
    label: "Halal Beats",
    singular: "pack",
    table: t.resources,
    idColumn: "id",
    list: ["title", "mood", "fileUrl"],
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "mood", label: "Mood", type: "text", required: true },
      { name: "body", label: "Description", type: "textarea", required: true },
      {
        name: "fileUrl",
        label: "Download file",
        type: "upload",
        accept: "application/zip,audio/mpeg,audio/wav",
        hint: "ZIP, MP3 or WAV, up to 40 MB. Instrument-free only. Visitors get this link by email.",
      },
    ],
  },
];

export const getSection = (key: string) => sections.find((s) => s.key === key);

export const listLabel = (section: Section, col: string) =>
  section.fields.find((f) => f.name === col)?.label ?? col;
