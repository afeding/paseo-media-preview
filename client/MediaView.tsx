import type { PluginTheme } from "@getpaseo/plugin";
import { Image, Text } from "react-native";
import type { MediaKind } from "../shared/media";
import { WebHtmlFrame, WebVideo, canPreviewInline } from "./web";

interface MediaViewProps {
  kind: MediaKind;
  url: string;
  theme: PluginTheme;
  /** Max height for video and image, fixed height for HTML. */
  height: number;
}

/** Renders an already-local media URL (blob:) by kind. */
export function MediaView({ kind, url, theme, height }: MediaViewProps) {
  if (!canPreviewInline) {
    return (
      <Text style={{ color: theme.colors.foregroundMuted }}>
        La vista previa solo funciona en escritorio y web.
      </Text>
    );
  }
  if (kind === "video") return <WebVideo url={url} maxHeight={height} />;
  if (kind === "html") return <WebHtmlFrame url={url} height={height} />;
  return (
    <Image
      source={{ uri: url }}
      resizeMode="contain"
      style={{ width: "100%", height, borderRadius: 8 }}
    />
  );
}
