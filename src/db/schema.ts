import { boolean, index, integer, jsonb, pgEnum, pgTable, serial, text, timestamp, uuid } from "drizzle-orm/pg-core";

/** Viral-video breakdowns shown as phone cards on the home page (PLAN §3 "projects"). */
export const breakdowns = pgTable("breakdowns", {
  slug: text("slug").primaryKey(),
  hook: text("hook").notNull(),
  title: text("title").notNull(),
  niche: text("niche").notNull(),
  platform: text("platform", { enum: ["Instagram Reel", "YouTube Short", "TikTok", "YouTube"] }).notNull(),
  published: text("published").notNull(), // display label, e.g. "Mar 2026"
  length: text("length").notNull(),
  views: text("views").notNull(),
  retention: integer("retention").notNull(),
  shares: text("shares").notNull(),
  poster: integer("poster").notNull().default(0),
  videoUrl: text("video_url"), // muted, instrument-free preview (Cloudinary URL or /public path)
  analysis: jsonb("analysis")
    .$type<{
      hook: string[];
      whyViral: string[];
      script: string[];
      emotions: string[];
      visuals: string[];
      lessons: string[];
    }>()
    .notNull(),
  featured: boolean("featured").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
  isPublished: boolean("is_published").notNull().default(true),
});

export const clients = pgTable("clients", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  logoUrl: text("logo_url"),
  sortOrder: integer("sort_order").notNull().default(0),
});

/** "They made the decision" results on the services page (PLAN §3 "stats"). */
export const results = pgTable("results", {
  id: serial("id").primaryKey(),
  client: text("client").notNull(),
  metric: text("metric").notNull(),
  fromValue: integer("from_value").notNull(),
  toValue: integer("to_value").notNull(),
  period: text("period").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

/** PLAN §3 "packages". */
export const services = pgTable("services", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  summary: text("summary").notNull(),
  price: text("price").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const processSteps = pgTable("process_steps", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const faqs = pgTable("faqs", {
  id: serial("id").primaryKey(),
  q: text("q").notNull(),
  a: text("a").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

/** Halal Beats packs. `fileUrl` is the Cloudinary download link; null until the file is uploaded. */
export const resources = pgTable("resources", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  mood: text("mood").notNull(),
  body: text("body").notNull(),
  fileUrl: text("file_url"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const leadStatus = pgEnum("lead_status", ["new", "contacted", "won", "lost"]);

export const leads = pgTable(
  "leads",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    channelUrl: text("channel_url"),
    message: text("message").notNull(),
    source: text("source").notNull().default("contact"),
    status: leadStatus("status").notNull().default("new"),
    notes: text("notes"),
    // Null means the team notification email never went out: check these by hand.
    notifiedAt: timestamp("notified_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("leads_email_created_idx").on(t.email, t.createdAt)],
);

/** People who asked for the free resources. */
export const subscribers = pgTable("subscribers", {
  email: text("email").primaryKey(),
  source: text("source").notNull().default("resources"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
