import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import type { Provider } from "../data/providers";

export default function ProviderRow({
  item,
  onAdd,
  isSelected,
}: {
  item: Provider;
  onAdd: () => void;
  isSelected?: boolean;
}) {
  const hasIcon = !!item.iconUrl;

  return (
    <Pressable
      onPress={onAdd}
      style={({ pressed }) => [
        styles.row,
        pressed && { opacity: 0.9 },
        isSelected && { borderColor: "rgba(17,24,39,0.25)" },
      ]}
    >
      <View style={styles.left}>
        {hasIcon ? (
          <View style={styles.icon}>
            <Image source={{ uri: item.iconUrl }} style={styles.iconImg} />
          </View>
        ) : null}

        <Text style={styles.name} numberOfLines={1}>
          {item.name}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    height: 66,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.06)",
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
    backgroundColor: "#FFFFFF",
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
    paddingRight: 12,
  },
  icon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.06)",
  },
  iconImg: { width: 22, height: 22, resizeMode: "contain" },
  name: { fontSize: 18, fontWeight: "700", color: "#111827", flexShrink: 1 },
});
