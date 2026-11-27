import { defineRpc } from "@getpaseo/plugin";
import { z } from "zod";

export type MediaKind = "video" | "image" | "html";

const MIME_BY_EXTENSION: Record<string, { kind: MediaKind; mime: string }> = {
  mp4: { kind: "video", mime: "video/mp4" },
  m4v: { kind: "video", mime: "video/mp4" },
  webm: { kind: "video", mime: "video/webm" },
  mov: { kind: "video", mime: "video/quicktime" },
  ogv: { kind: "video", mime: "video/ogg" },
  png: { kind: "image", mime: "image/png" },
  jpg: { kind: "image", mime: "image/jpeg" },
  jpeg: { kind: "image", mime: "image/jpeg" },
  gif: { kind: "image", mime: "image/gif" },
  webp: { kind: "image", mime: "image/webp" },
  svg: { kind: "image", mime: "image/svg+xml" },
  html: { kind: "html", mime: "text/html" },
  htm: { kind: "html", mime: "text/html" },
};

export const VIDEO_EXTENSIONS = Object.keys(MIME_BY_EXTENSION).filter(
  (ext) => MIME_BY_EXTENSION[ext].kind === "video",
);

export function mediaTypeOf(path: string): { kind: MediaKind; mime: string } | null {
  const ext = path.split(/[\\/]/).pop()?.split(".").pop()?.toLowerCase() ?? "";
  return MIME_BY_EXTENSION[ext] ?? null;
}

/** Bytes per chunk RPC. Well under the 100 MiB frame limit and the 16 MiB Android limit. */
export const CHUNK_BYTES = 8 * 1024 * 1024;
/** Above this size the timeline card waits for a tap before downloading. */
export const AUTOLOAD_MAX_BYTES = 30 * 1024 * 1024;
/** Hard cap: the whole file ends up in client memory as a Blob. */
export const MAX_PREVIEW_BYTES = 1024 * 1024 * 1024;

export const mediaItemSchema = z.object({
  path: z.string(),
  name: z.string(),
  kind: z.enum(["video", "image", "html"]),
  mime: z.string(),
  size: z.number(),
  title: z.string().optional(),
});
export type MediaItem = z.output<typeof mediaItemSchema>;

export const MEDIA_TIMELINE_KIND = "media-preview";

export const readChunkRpc = defineRpc({
  name: "media.chunk",
  input: z.object({ path: z.string(), offset: z.number().int().min(0), length: z.number().int().positive() }),
  output: z.instanceof(Uint8Array),
});
