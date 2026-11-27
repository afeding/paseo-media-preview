import type { PluginServerContext } from "@getpaseo/plugin/server";
import { readChunk, showMediaTool } from "./server/media";
import { readChunkRpc } from "./shared/media";

export default function contribute(server: PluginServerContext) {
  server.handle(readChunkRpc, readChunk);
  server.addHook("agent.open.before", async ({ request }) => {
    if (request.background || request.purpose === "history") return;
    return { ...request, tools: [...request.tools, showMediaTool] };
  });
  return () => {};
}
