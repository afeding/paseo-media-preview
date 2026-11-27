import { useRpc } from "@getpaseo/plugin/client";
import { useEffect, useState } from "react";
import { CHUNK_BYTES, type MediaItem, readChunkRpc } from "../shared/media";
import { createBlobUrl, revokeBlobUrl } from "./web";

export type MediaUrlState =
  | { status: "idle" }
  | { status: "loading"; loaded: number }
  | { status: "ready"; url: string }
  | { status: "error"; message: string };

/** Downloads the file from the daemon in chunks and exposes it as a local blob URL. */
export function useMediaUrl(item: MediaItem, enabled: boolean): MediaUrlState {
  const readChunk = useRpc(readChunkRpc);
  const [state, setState] = useState<MediaUrlState>({ status: "idle" });

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    let url: string | null = null;

    (async () => {
      const parts: Uint8Array[] = [];
      let offset = 0;
      setState({ status: "loading", loaded: 0 });
      while (offset < item.size) {
        const chunk = await readChunk({ path: item.path, offset, length: CHUNK_BYTES });
        if (cancelled) return;
        if (chunk.byteLength === 0) break;
        parts.push(chunk);
        offset += chunk.byteLength;
        setState({ status: "loading", loaded: offset });
      }
      url = createBlobUrl(parts, item.mime);
      if (!url) {
        setState({ status: "error", message: "La vista previa solo funciona en escritorio y web." });
        return;
      }
      setState({ status: "ready", url });
    })().catch((error: unknown) => {
      if (!cancelled) {
        setState({ status: "error", message: error instanceof Error ? error.message : String(error) });
      }
    });

    return () => {
      cancelled = true;
      if (url) revokeBlobUrl(url);
    };
  }, [enabled, item.path, item.size, item.mime, readChunk]);

  return state;
}
