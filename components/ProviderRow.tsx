import { Ionicons } from "@expo/vector-icons";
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
  return (
    <Pressable
      onPress={onAdd}
      style={({ pressed }) => [
        styles.row,
        { borderColor: item.color },
        pressed && { opacity: 0.85 },
      ]}
    >
      <View style={styles.left}>
        <Image source={{ uri: item.iconUrl }} style={styles.icon} />
        <Text style={styles.name} numberOfLines={1}>
          {item.name}
        </Text>
      </View>

      {isSelected ? (
        <Ionicons name="checkmark" size={22} color="#111827" />
      ) : (
        <Ionicons name="add" size={28} color={item.color} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    height: 70,
    borderRadius: 16,
    backgroundColor: "#fff",
    borderWidth: 2,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
    paddingRight: 12,
  },
  icon: { width: 36, height: 36, borderRadius: 10, backgroundColor: "#fff" },
  name: { fontSize: 18, fontWeight: "700", color: "#111827", flexShrink: 1 },
});
