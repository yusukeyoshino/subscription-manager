import { Ionicons } from "@expo/vector-icons";
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

const ICONS: string[] = [
  "football-outline",
  "car-outline",
  "restaurant-outline",
  "baseball-outline",
  "home-outline",
  "barbell-outline",
  "cafe-outline",
  "person-outline",
  "card-outline",
  "musical-note-outline",
  "cart-outline",
  "leaf-outline",
  "magnet-outline",
  "bicycle-outline",
  "airplane-outline",
  "umbrella-outline",
  "medical-outline",
  "play-outline",
  "cash-outline",
  "paper-plane-outline",
  "school-outline",
  "flash-outline",
  "wine-outline",
  "book-outline",
  "train-outline",
  "compass-outline",
  "chatbox-outline",
  "desktop-outline",
];

export default function IconPickerModal({
  visible,
  onClose,
  onPick,
}: {
  visible: boolean;
  onClose: () => void;
  onPick: (iconName: string) => void;
}) {
  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Pressable onPress={onClose} hitSlop={10}>
              <Ionicons name="chevron-down" size={26} color="#6B7280" />
            </Pressable>
            <Text style={styles.title}>Choose Icon</Text>
            <View style={{ width: 26 }} />
          </View>

          <FlatList
            data={ICONS}
            keyExtractor={(i) => i}
            numColumns={4}
            contentContainerStyle={styles.grid}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => {
                  onPick(item);
                  onClose();
                }}
                style={({ pressed }) => [
                  styles.cell,
                  pressed && { opacity: 0.7 },
                ]}
              >
                <Ionicons name={item as any} size={28} color="#111827" />
              </Pressable>
            )}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 14,
    maxHeight: "85%",
  },
  header: {
    height: 56,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E5E7EB",
  },
  title: { fontSize: 18, fontWeight: "800", color: "#111827" },
  grid: { padding: 14, gap: 12 },
  cell: {
    flex: 1,
    height: 74,
    margin: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },
});
