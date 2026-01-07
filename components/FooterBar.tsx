import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, View } from "react-native";

export default function FooterBar({
  onAdd,
  onSettings,
}: {
  onAdd: () => void;
  onSettings: () => void;
}) {
  return (
    <View style={styles.container}>
      <View style={styles.side} />
      <Pressable
        onPress={onAdd}
        style={({ pressed }) => [styles.plusBtn, pressed && { opacity: 0.85 }]}
      >
        <Ionicons name="add" size={30} color="#fff" />
      </Pressable>
      <Pressable
        onPress={onSettings}
        style={({ pressed }) => [styles.sideBtn, pressed && { opacity: 0.75 }]}
      >
        <Ionicons name="settings-outline" size={24} color="#111827" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 78,
    paddingHorizontal: 16,
    backgroundColor: "#fff",
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#E5E7EB",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  side: { width: 44, height: 44 },
  sideBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F3F4F6",
  },
  plusBtn: {
    width: 60,
    height: 60,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#111827",
  },
});
