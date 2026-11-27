import type { PluginClientContext } from "@getpaseo/plugin/client";
import { MEDIA_TIMELINE_KIND, VIDEO_EXTENSIONS, mediaItemSchema } from "./shared/media";
import { MediaTimelineCard } from "./client/MediaTimelineCard";
import { VideoFilePanel } from "./client/VideoFilePanel";

export default function contribute(client: PluginClientContext) {
  client.addFilePanel({
    id: "video",
    title: "Video",
    icon: "Film",
    files: { extensions: VIDEO_EXTENSIONS },
    Component: VideoFilePanel,
  });
  client.addTimelineRenderer({
    kind: MEDIA_TIMELINE_KIND,
    version: 1,
    schema: mediaItemSchema,
    Component: MediaTimelineCard,
  });
  return () => {};
}
