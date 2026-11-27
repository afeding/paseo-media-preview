import type { PluginServerContext } from "@getpaseo/plugin/server";
import { readChunk, repostCardsAfterTurn, showMediaTool } from "./server/media";
import { readChunkRpc } from "./shared/media";

export default function contribute(server: PluginServerContext) {
  server.handle(readChunkRpc, readChunk);
  server.addHook("agent.open.before", async ({ request }) => {
    if (request.background || request.purpose === "history") return;
    return { ...request, tools: [...request.tools, showMediaTool] };
  });
  server.addHook("agent.turn.after", async ({ agent }, { paseo }) => {
    await repostCardsAfterTurn(agent.id, paseo);
  });
  return () => {};
}
