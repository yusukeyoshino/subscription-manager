import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { isValidHex } from "../utils/colors";
import { moneyToCents } from "../utils/money";

export type SubscriptionDraft = {
  providerId?: string | null;
  iconType: "url" | "ion";
  iconValue: string; // url or ion name
  color: string;
  name: string;
  description: string;
  priceText: string; // "12.34"
  remindDay: number | null; // null => Never
};

export default function SubscriptionEditorCard({
  visible,
  initial,
  allowIconEdit,
  onBack,
  onAdd,
  onOpenIconPicker,
  onOpenColorPicker,
}: {
  visible: boolean; // used for resetting draft when shown
  initial: SubscriptionDraft;
  allowIconEdit: boolean;
  onBack: () => void;
  onAdd: (payload: {
    providerId?: string | null;
    name: string;
    description: string | null;
    priceCents: number;
    remindDay: number | null;
    color: string;
    iconType: "url" | "ion";
    iconValue: string;
  }) => void;
  onOpenIconPicker: () => void;
  onOpenColorPicker: () => void;
}) {
  const [draft, setDraft] = useState<SubscriptionDraft>(initial);
  const [showMore, setShowMore] = useState(true);

  useEffect(() => {
    if (visible) setDraft(initial);
  }, [visible, initial]);

  const canAdd = draft.name.trim().length > 0 && isValidHex(draft.color);

  const set = <K extends keyof SubscriptionDraft>(
    k: K,
    v: SubscriptionDraft[K]
  ) => setDraft((d) => ({ ...d, [k]: v }));

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{ flex: 1 }}
    >
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={onBack} hitSlop={10}>
          <Ionicons name="chevron-back" size={26} color="#6B7280" />
        </Pressable>

        <Text style={styles.headerTitle}>New Subscription</Text>

        <Pressable
          onPress={() => {
            if (!canAdd) return;
            onAdd({
              providerId: draft.providerId ?? null,
              name: draft.name.trim(),
              description: draft.description.trim()
                ? draft.description.trim()
                : null,
              priceCents: moneyToCents(draft.priceText),
              remindDay: draft.remindDay,
              color: draft.color,
              iconType: draft.iconType,
              iconValue: draft.iconValue,
            });
          }}
          hitSlop={10}
        >
          <Text style={[styles.addText, !canAdd && { opacity: 0.35 }]}>
            Add
          </Text>
        </Pressable>
      </View>

      {/* Card + Cancel */}
      <View style={styles.cardWrap}>
        <View style={[styles.card, { backgroundColor: draft.color }]}>
          {/* Top row: icon + $ + price */}
          <View style={styles.cardTop}>
            <Pressable
              disabled={!allowIconEdit}
              onPress={onOpenIconPicker}
              style={({ pressed }) => [
                styles.iconSlot,
                pressed && allowIconEdit && { opacity: 0.85 },
              ]}
            >
              {draft.iconType === "ion" ? (
                <Ionicons
                  name={(draft.iconValue as any) || "add"}
                  size={26}
                  color="#111827"
                />
              ) : (
                <Ionicons name="image-outline" size={26} color="#111827" />
              )}

              {allowIconEdit &&
              draft.name.trim() === "" &&
              draft.iconValue === "pricetag-outline" ? (
                <Text style={styles.addIconHint}>Add{"\n"}icon</Text>
              ) : null}
            </Pressable>

            <View style={styles.currencyBox}>
              <Text style={styles.currencySymbol}>$</Text>
            </View>

            <TextInput
              value={draft.priceText}
              onChangeText={(t) => set("priceText", t)}
              placeholder="0.00"
              placeholderTextColor="rgba(17,24,39,0.25)"
              keyboardType="decimal-pad"
              style={styles.priceInput}
            />
          </View>

          <View style={styles.divider} />

          <Row label="Name">
            <TextInput
              value={draft.name}
              onChangeText={(t) => set("name", t)}
              placeholder="Enter name"
              placeholderTextColor="rgba(17,24,39,0.25)"
              style={styles.rowInput}
            />
          </Row>

          <Row label="Description">
            <TextInput
              value={draft.description}
              onChangeText={(t) => set("description", t)}
              placeholder="Enter description"
              placeholderTextColor="rgba(17,24,39,0.25)"
              style={styles.rowInput}
            />
          </Row>

          {showMore ? (
            <>
              {/* ✅ Color opens picker modal */}
              <Row label="Color">
                <Pressable
                  onPress={onOpenColorPicker}
                  style={({ pressed }) => [
                    styles.colorChipWrap,
                    pressed && { opacity: 0.85 },
                  ]}
                >
                  <View
                    style={[styles.colorChip, { backgroundColor: draft.color }]}
                  />
                  <Text style={styles.colorText}>{draft.color}</Text>
                  <Ionicons name="chevron-forward" size={18} color="#111827" />
                </Pressable>
              </Row>

              <Row label="Remind me">
                <TextInput
                  value={draft.remindDay ? String(draft.remindDay) : ""}
                  onChangeText={(t) => {
                    const cleaned = t.replace(/[^\d]/g, "");
                    if (!cleaned) return set("remindDay", null);
                    const n = Number(cleaned);
                    if (!Number.isFinite(n)) return;
                    if (n < 1) return set("remindDay", 1);
                    if (n > 31) return set("remindDay", 31);
                    set("remindDay", n);
                  }}
                  placeholder="Never"
                  placeholderTextColor="rgba(17,24,39,0.25)"
                  keyboardType="number-pad"
                  style={styles.rowInput}
                />
              </Row>
            </>
          ) : null}

          <Pressable
            onPress={() => setShowMore((v) => !v)}
            style={styles.moreBtn}
          >
            <Text style={styles.moreText}>
              {showMore ? "FEWER OPTIONS" : "MORE OPTIONS"}
            </Text>
            <Ionicons
              name={showMore ? "chevron-up" : "chevron-down"}
              size={18}
              color="#111827"
            />
          </Pressable>
        </View>

        {/* ✅ Big Cancel button under card */}
        <Pressable
          onPress={onBack}
          style={({ pressed }) => [
            styles.cancelBtn,
            pressed && { opacity: 0.85 },
          ]}
        >
          <Text style={styles.cancelText}>Cancel</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <View style={{ flex: 1 }} />
      <View style={styles.rowRight}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: 56,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F3F4F6",
  },
  headerTitle: { fontSize: 18, fontWeight: "800", color: "#111827" },
  addText: { fontSize: 16, fontWeight: "900", color: "#9CA3AF" },

  cardWrap: {
    flex: 1,
    paddingTop: 8,
    paddingBottom: 14,
    backgroundColor: "#F3F4F6",
  },

  card: {
    marginHorizontal: 16,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "rgba(17,24,39,0.12)",
    backgroundColor: "#fff",
  },

  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 10,
  },
  iconSlot: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(255,255,255,0.75)",
    alignItems: "center",
    justifyContent: "center",
  },
  addIconHint: {
    position: "absolute",
    fontSize: 12,
    fontWeight: "900",
    color: "#111827",
    textAlign: "center",
  },

  currencyBox: {
    width: 64,
    height: 64,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.65)",
    alignItems: "center",
    justifyContent: "center",
  },
  currencySymbol: { fontSize: 30, fontWeight: "900", color: "#111827" },

  priceInput: {
    flex: 1,
    height: 64,
    borderRadius: 12,
    paddingHorizontal: 14,
    backgroundColor: "rgba(255,255,255,0.65)",
    fontSize: 34,
    fontWeight: "900",
    color: "#111827",
    textAlign: "right",
  },

  divider: {
    height: 1,
    backgroundColor: "rgba(17,24,39,0.12)",
    marginVertical: 12,
  },

  row: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "rgba(17,24,39,0.12)",
  },
  rowLabel: { fontSize: 18, fontWeight: "900", color: "#111827" },
  rowRight: { minWidth: 180, alignItems: "flex-end" },
  rowInput: {
    fontSize: 18,
    fontWeight: "800",
    color: "#111827",
    textAlign: "right",
  },

  // ✅ color row button
  colorChipWrap: { flexDirection: "row", alignItems: "center", gap: 10 },
  colorChip: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "rgba(17,24,39,0.18)",
  },
  colorText: { fontSize: 16, fontWeight: "900", color: "#111827" },

  moreBtn: {
    height: 48,
    marginTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "rgba(17,24,39,0.12)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  moreText: {
    fontSize: 14,
    fontWeight: "900",
    color: "#111827",
    letterSpacing: 0.3,
  },

  // ✅ Cancel button
  cancelBtn: {
    height: 54,
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 14,
    backgroundColor: "#9CA3AF",
    alignItems: "center",
    justifyContent: "center",
  },
  cancelText: { color: "#fff", fontSize: 16, fontWeight: "900" },
});
