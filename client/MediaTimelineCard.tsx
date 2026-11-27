import type { PluginTimelineItemProps } from "@getpaseo/plugin/client";
import { useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { AUTOLOAD_MAX_BYTES, type MediaItem } from "../shared/media";
import { MediaView } from "./MediaView";
import { useMediaUrl } from "./useMediaUrl";

function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function MediaTimelineCard({ item, theme, layout }: PluginTimelineItemProps<MediaItem>) {
  const media = item.data;
  const [requested, setRequested] = useState(media.size <= AUTOLOAD_MAX_BYTES);
  const state = useMediaUrl(media, requested);
  const height = layout.compact ? 260 : media.kind === "html" ? 480 : 420;
  const { colors } = theme;

  return (
    <View
      style={{
        marginVertical: 6,
        padding: 10,
        gap: 8,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surface1,
        maxWidth: 760,
      }}
    >
      <Text style={{ color: colors.foreground, fontWeight: "600" }} numberOfLines={1}>
        {media.title ?? media.name}
      </Text>
      <Text style={{ color: colors.foregroundMuted, fontSize: 12 }} numberOfLines={1}>
        {media.path} · {formatSize(media.size)}
      </Text>

      {state.status === "idle" && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Cargar ${media.name}`}
          onPress={() => setRequested(true)}
          style={{
            alignSelf: "flex-start",
            paddingVertical: 6,
            paddingHorizontal: 12,
            borderRadius: 6,
            backgroundColor: colors.accent,
          }}
        >
          <Text style={{ color: colors.accentForeground }}>Cargar vista previa</Text>
        </Pressable>
      )}
      {state.status === "loading" && (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <ActivityIndicator color={colors.foregroundMuted} />
          <Text style={{ color: colors.foregroundMuted }}>
            Cargando {formatSize(state.loaded)} de {formatSize(media.size)}
          </Text>
        </View>
      )}
      {state.status === "error" && (
        <Text style={{ color: colors.statusDanger }}>{state.message}</Text>
      )}
      {state.status === "ready" && (
        <MediaView kind={media.kind} url={state.url} theme={theme} height={height} />
      )}
    </View>
  );
}
