import { z } from "zod";

const email = z
  .string()
  .trim()
  .max(200, "That email address is too long.")
  .toLowerCase()
  .pipe(z.email("Enter an email address like name@example.com."));

export const enquirySchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(120, "Use 120 characters or fewer."),
  email,
  channel: z
    .string()
    .trim()
    .max(300, "That link is too long.")
    .refine((v) => v === "" || /^https?:\/\/\S+$/i.test(v), "Enter a full link starting with https://, or leave it empty.")
    .transform((v) => v || null),
  message: z
    .string()
    .trim()
    .min(10, "Tell us a little about your project (at least 10 characters).")
    .max(4000, "Keep it under 4,000 characters."),
});

export const resourceSchema = z.object({ email });

/** First error message per field, for the form UI. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}
