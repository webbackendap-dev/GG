import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";

// Content type → file extension. Only these can be uploaded; the stored name
// and Content-Type come from this list, never from the uploaded file name.
const ALLOWED: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "video/mp4": "mp4",
  "video/webm": "webm",
  "audio/mpeg": "mp3",
  "audio/wav": "wav",
  "audio/x-wav": "wav",
  "application/zip": "zip",
  "application/x-zip-compressed": "zip",
};

export const MAX_UPLOAD_BYTES = 40 * 1024 * 1024;

type R2Bucket = {
  put(key: string, value: ReadableStream | ArrayBuffer, opts?: { httpMetadata?: { contentType?: string; contentDisposition?: string } }): Promise<unknown>;
};

/**
 * Stores a file in the R2 "MEDIA" bucket (wrangler.jsonc) and returns its
 * public URL (NEXT_PUBLIC_MEDIA_URL + key). Throws a message fit to show the admin.
 */
export async function uploadMedia(file: File, folder: string, accept?: string): Promise<string> {
  const ext = ALLOWED[file.type];
  if (!ext || (accept && !accept.split(",").includes(file.type))) {
    throw new Error(`That file type (${file.type || "unknown"}) isn't allowed here.`);
  }
  if (file.size > MAX_UPLOAD_BYTES) throw new Error("That file is over 40 MB. Compress it and try again.");

  const base = process.env.NEXT_PUBLIC_MEDIA_URL?.replace(/\/$/, "");
  if (!base) throw new Error("Media storage isn't connected yet (NEXT_PUBLIC_MEDIA_URL is not set).");

  let bucket: R2Bucket | undefined;
  try {
    const { env } = await getCloudflareContext({ async: true });
    bucket = (env as unknown as { MEDIA?: R2Bucket }).MEDIA;
  } catch (err) {
    console.error("[media] no Cloudflare context", err);
  }
  if (!bucket) throw new Error("Media storage isn't connected yet (no MEDIA bucket binding).");

  const key = `${folder}/${crypto.randomUUID()}.${ext}`;
  await bucket.put(key, await file.arrayBuffer(), {
    httpMetadata: {
      contentType: file.type,
      ...(ext === "zip" ? { contentDisposition: "attachment" } : {}),
    },
  });
  return `${base}/${key}`;
}
