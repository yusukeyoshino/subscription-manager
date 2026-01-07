import { Ionicons } from "@expo/vector-icons";
import { Image, StyleSheet, Text, View } from "react-native";
import type { SubscriptionRow as Sub } from "../db/schema";
import { centsToMoney } from "../utils/money";

const isDarkHex = (hex: string) => {
  // expects #RRGGBB
  if (!hex || hex.length !== 7) return false;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  // perceived luminance
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum < 0.55;
};

export default function SubscriptionRow({ item }: { item: Sub }) {
  const dark = isDarkHex(item.color);
  const textColor = dark ? "#FFFFFF" : "#111827";
  const subTextColor = dark ? "rgba(255,255,255,0.85)" : "rgba(17,24,39,0.85)";

  return (
    <View
      style={[
        styles.row,
        { backgroundColor: item.color, borderColor: "rgba(0,0,0,0.08)" },
      ]}
    >
      <View style={styles.left}>
        {item.iconType === "url" ? (
          <View
            style={[
              styles.iconWrap,
              { backgroundColor: "rgba(255,255,255,0.9)" },
            ]}
          >
            <Image source={{ uri: item.iconValue }} style={styles.iconImg} />
          </View>
        ) : (
          <View
            style={[
              styles.iconWrap,
              { backgroundColor: "rgba(255,255,255,0.9)" },
            ]}
          >
            <Ionicons name={item.iconValue as any} size={18} color="#111827" />
          </View>
        )}

        <Text style={[styles.name, { color: textColor }]} numberOfLines={1}>
          {item.name}
        </Text>
      </View>

      <Text style={[styles.price, { color: subTextColor }]}>
        {centsToMoney(item.priceCents)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    height: 66,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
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
    paddingRight: 10,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  iconImg: { width: 22, height: 22, resizeMode: "contain" },
  name: { fontSize: 16, fontWeight: "800", flexShrink: 1 },
  price: { fontSize: 16, fontWeight: "900" },
});
