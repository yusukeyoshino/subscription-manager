import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, View } from "react-native";

export default function FooterBar({
  onAdd,
  onToggleLanguage,
}: {
  onAdd: () => void;
  onToggleLanguage: () => void;
}) {
  return (
    <View style={styles.container}>
      <View style={styles.side}>
        <Pressable
          onPress={onToggleLanguage}
          hitSlop={10}
          style={({ pressed }) => [styles.iconBtn, pressed && { opacity: 0.8 }]}
        >
          <Ionicons name="language-outline" size={22} color="#111827" />
        </Pressable>
      </View>

      <Pressable
        onPress={onAdd}
        style={({ pressed }) => [styles.plusBtn, pressed && { opacity: 0.85 }]}
      >
        <Ionicons name="add" size={30} color="#fff" />
      </Pressable>

      <View style={styles.side} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 96,
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: "#F3F4F6",
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
  },
  side: {
    width: 60,
    height: 60,
    alignItems: "center",
    justifyContent: "center",
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.06)",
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
