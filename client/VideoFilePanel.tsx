import { type PluginFilePanelProps, useFileUrl } from "@getpaseo/plugin/client";
import { Loading } from "@getpaseo/plugin/client/ui";
import { Text, View } from "react-native";
import { MediaView } from "./MediaView";

export function VideoFilePanel({ file, theme, layout }: PluginFilePanelProps) {
  const url = useFileUrl(file);
  if (url.status === "loading") return <Loading />;
  if (url.status === "error") {
    return <Text style={{ color: theme.colors.statusDanger, padding: 16 }}>{url.error.message}</Text>;
  }
  return (
    <View
      style={{
        flex: 1,
        padding: layout.compact ? 8 : 16,
        justifyContent: "center",
        backgroundColor: theme.colors.surface0,
      }}
    >
      <MediaView kind="video" url={url.url} theme={theme} height={2000} />
    </View>
  );
}
