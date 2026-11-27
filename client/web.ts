import { createElement, type ReactElement } from "react";
import { Platform } from "react-native";

// DOM-only code lives here. Each export is gated on web and is a no-op elsewhere.
declare const URL: {
  createObjectURL(blob: unknown): string;
  revokeObjectURL(url: string): void;
};
declare const Blob: new (parts: readonly Uint8Array[], options: { type: string }) => unknown;

export const canPreviewInline = Platform.OS === "web";

export function createBlobUrl(parts: readonly Uint8Array[], mime: string): string | null {
  if (!canPreviewInline) return null;
  return URL.createObjectURL(new Blob(parts, { type: mime }));
}

export function revokeBlobUrl(url: string): void {
  if (canPreviewInline) URL.revokeObjectURL(url);
}

export function WebVideo({ url, maxHeight }: { url: string; maxHeight: number }): ReactElement | null {
  if (!canPreviewInline) return null;
  return createElement("video", {
    src: url,
    controls: true,
    preload: "metadata",
    style: { width: "100%", maxHeight, borderRadius: 8, background: "#000", display: "block" },
  });
}

/** Scripts run, but in an opaque origin: the page cannot reach Paseo or its storage. */
export function WebHtmlFrame({ url, height }: { url: string; height: number }): ReactElement | null {
  if (!canPreviewInline) return null;
  return createElement("iframe", {
    src: url,
    sandbox: "allow-scripts",
    style: { width: "100%", height, border: "none", borderRadius: 8, background: "#fff" },
  });
}
