import { open, stat } from "node:fs/promises";
import path from "node:path";
import type { RpcInput } from "@getpaseo/plugin";
import { type AgentToolContext, defineAgentTool } from "@getpaseo/plugin/server";
import { z } from "zod";
import {
  CHUNK_BYTES,
  MAX_PREVIEW_BYTES,
  MEDIA_TIMELINE_KIND,
  type MediaItem,
  mediaTypeOf,
  type readChunkRpc,
} from "../shared/media";

/** Reads one slice of a media file. Only extensions this plugin previews are served. */
export async function readChunk({ path: filePath, offset, length }: RpcInput<typeof readChunkRpc>) {
  if (!path.isAbsolute(filePath) || !mediaTypeOf(filePath)) {
    throw new Error(`Not a previewable media file: ${filePath}`);
  }
  const handle = await open(filePath, "r");
  try {
    const buffer = Buffer.alloc(Math.min(length, CHUNK_BYTES));
    const { bytesRead } = await handle.read(buffer, 0, buffer.length, offset);
    return new Uint8Array(buffer.buffer, buffer.byteOffset, bytesRead);
  } finally {
    await handle.close();
  }
}

async function describeMedia(filePath: string, title?: string): Promise<MediaItem> {
  const type = mediaTypeOf(filePath);
  if (!type) {
    throw new Error("Unsupported file type. Use a video (mp4, webm, mov), image or .html file.");
  }
  const info = await stat(filePath);
  if (!info.isFile()) throw new Error(`Not a file: ${filePath}`);
  if (info.size > MAX_PREVIEW_BYTES) {
    throw new Error(`File too large to preview (${Math.round(info.size / 1e6)} MB, max 1 GB).`);
  }
  return { path: filePath, name: path.basename(filePath), ...type, size: info.size, title };
}

export const showMediaTool = defineAgentTool({
  name: "show_media",
  title: "Show media",
  description:
    "Show a local video (mp4, webm, mov), image (png, jpg, gif, webp, svg) or HTML file to the user, " +
    "rendered inline in the chat (video player, image, or HTML preview). Use it whenever the user " +
    "should see a media file or a generated page. Relative paths resolve from the agent's working directory.",
  input: z.object({
    path: z.string().min(1).describe("Absolute path, or relative to the working directory"),
    title: z.string().optional().describe("Optional caption shown above the preview"),
  }),
  async execute({ path: rawPath, title }, { agent, paseo }) {
    const filePath = path.resolve(agent.cwd, rawPath);
    const item = await describeMedia(filePath, title);
    const id = `media-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    await appendCard(paseo, agent.id, id, item);
    const pending = shownThisTurn.get(agent.id) ?? [];
    pending.push({ id, item });
    shownThisTurn.set(agent.id, pending);
    return { text: `Shown to the user in the chat: ${item.name} (${item.kind}).` };
  },
});

type Paseo = AgentToolContext["paseo"];

/** Cards shown during the running turn, per agent. */
const shownThisTurn = new Map<string, { id: string; item: MediaItem }[]>();

function appendCard(paseo: Paseo, agentId: string, id: string, item: MediaItem) {
  return paseo.agents.ref(agentId).timeline.append({
    type: "plugin",
    id,
    kind: MEDIA_TIMELINE_KIND,
    version: 1,
    data: item,
  });
}

/**
 * When a turn ends Paseo folds everything before the final reply into the collapsed tools row,
 * hiding the cards shown live. Append them again so they stay visible after the reply.
 */
export async function repostCardsAfterTurn(agentId: string, paseo: Paseo) {
  const pending = shownThisTurn.get(agentId);
  if (!pending?.length) return;
  shownThisTurn.delete(agentId);
  for (const { id, item } of pending) {
    await appendCard(paseo, agentId, `${id}-final`, item);
  }
}
