import "server-only";

// Content type → [file extension, Cloudinary resource type]. Only these can be
// uploaded; the stored name comes from this list, never from the uploaded file name.
// Cloudinary files audio under "video"; zips are "raw" (served as-is).
const ALLOWED: Record<string, [ext: string, kind: "image" | "video" | "raw"]> = {
  "image/jpeg": ["jpg", "image"],
  "image/png": ["png", "image"],
  "image/webp": ["webp", "image"],
  "image/avif": ["avif", "image"],
  "video/mp4": ["mp4", "video"],
  "video/webm": ["webm", "video"],
  "audio/mpeg": ["mp3", "video"],
  "audio/wav": ["wav", "video"],
  "audio/x-wav": ["wav", "video"],
  "application/zip": ["zip", "raw"],
  "application/x-zip-compressed": ["zip", "raw"],
};

export const MAX_UPLOAD_BYTES = 40 * 1024 * 1024;

/** Top-level Cloudinary folder, so this site's files stay together in the media library. */
const ROOT_FOLDER = "alayah";

async function sha1Hex(text: string) {
  const digest = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export type UploadTicket = { endpoint: string; fields: Record<string, string> };

/**
 * Checks a planned upload and returns a signed Cloudinary upload ticket: the
 * endpoint plus the form fields (signature, api_key, folder, ...) to POST with
 * the file. The browser uses it to upload straight to Cloudinary, so large
 * files never pass through our server (Vercel caps request bodies at 4.5 MB).
 * The signature fixes folder and file name and expires after about an hour.
 * Throws a message fit to show the admin.
 */
export async function createUploadTicket(type: string, size: number, folder: string, accept?: string): Promise<UploadTicket> {
  const entry = ALLOWED[type];
  if (!entry || (accept && !accept.split(",").includes(type))) {
    throw new Error(`That file type (${type || "unknown"}) isn't allowed here.`);
  }
  if (size > MAX_UPLOAD_BYTES) throw new Error("That file is over 40 MB. Compress it and try again.");

  const cloud = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const secret = process.env.CLOUDINARY_API_SECRET;
  if (!cloud || !apiKey || !secret) {
    console.error("[media] Cloudinary not configured: set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET");
    throw new Error("Media storage isn't connected yet (Cloudinary keys are not set).");
  }

  const [ext, kind] = entry;
  // Raw files keep their extension in the URL so downloads are named *.zip.
  const params: Record<string, string> = {
    folder: `${ROOT_FOLDER}/${folder}`,
    public_id: kind === "raw" ? `${crypto.randomUUID()}.${ext}` : crypto.randomUUID(),
    timestamp: String(Math.floor(Date.now() / 1000)),
  };
  // Signature: the signed params sorted by name, joined as a query string, then the secret.
  const toSign = Object.keys(params).sort().map((k) => `${k}=${params[k]}`).join("&");
  return {
    endpoint: `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloud)}/${kind}/upload`,
    fields: { ...params, api_key: apiKey, signature: await sha1Hex(toSign + secret) },
  };
}

/**
 * Server-side upload (fallback when the browser didn't upload directly, e.g.
 * a small file sent with JavaScript off). Returns the file's https URL.
 */
export async function uploadMedia(file: File, folder: string, accept?: string): Promise<string> {
  const { endpoint, fields } = await createUploadTicket(file.type, file.size, folder, accept);
  const body = new FormData();
  for (const [k, v] of Object.entries(fields)) body.set(k, v);
  body.set("file", file);

  let res: Response;
  try {
    res = await fetch(endpoint, { method: "POST", body });
  } catch (err) {
    console.error("[media] Cloudinary unreachable", err);
    throw new Error("Couldn't reach the media service. Try again in a moment.");
  }
  const json = (await res.json().catch(() => ({}))) as { secure_url?: string; error?: { message?: string } };
  if (!res.ok || !json.secure_url) {
    console.error("[media] Cloudinary upload failed", res.status, json.error?.message);
    // 4xx messages (e.g. "File size too large") are useful to the admin; 5xx/auth details are not.
    const shown = res.status >= 400 && res.status < 500 && res.status !== 401 ? json.error?.message : undefined;
    throw new Error(shown ? `Upload rejected: ${shown}` : "The media service couldn't store that file. Try again.");
  }
  return json.secure_url;
}
