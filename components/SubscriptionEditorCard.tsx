import { Ionicons } from "@expo/vector-icons";
import { useEffect, useMemo, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { isValidHex } from "../utils/colors";
import { moneyToCents } from "../utils/money";
import { t } from "../utils/i18n";

export type SubscriptionDraft = {
  providerId?: string | null;
  iconType: "url" | "ion" | "none";
  iconValue: string; // url or ion name ("" if none)
  color: string;
  name: string;
  description: string;
  priceText: string; // "12.34"
  remindDay: number | null; // null => Never
};

const luminance = (hex: string) => {
  if (!hex || hex.length !== 7) return 1;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
};

const contrastText = (bg: string) => (luminance(bg) < 0.55 ? "#FFFFFF" : "#111827");
const subText = (bg: string) => (luminance(bg) < 0.55 ? "rgba(255,255,255,0.85)" : "rgba(17,24,39,0.85)");
const placeholderText = (bg: string) => (luminance(bg) < 0.55 ? "rgba(255,255,255,0.35)" : "rgba(17,24,39,0.25)");

export default function SubscriptionEditorCard({
  visible,
  mode, // "add" | "edit"
  initial,
  allowIconEdit,
  onBack,
  onSubmit,
  onDelete,
  onOpenIconPicker,
  onOpenColorPicker,
}: {
  visible: boolean;
  mode: "add" | "edit";
  initial: SubscriptionDraft;
  allowIconEdit: boolean;
  onBack: () => void;
  onSubmit: (payload: {
    providerId?: string | null;
    name: string;
    description: string | null;
    priceCents: number;
    remindDay: number | null;
    color: string;
    iconType: "url" | "ion" | "none";
    iconValue: string;
  }) => void;
  onDelete?: () => void;
  onOpenIconPicker: () => void;
  onOpenColorPicker: () => void;
}) {
  const [draft, setDraft] = useState<SubscriptionDraft>(initial);
  const [showMore, setShowMore] = useState(true);
  const [dayPickerOpen, setDayPickerOpen] = useState(false);

  useEffect(() => {
    if (visible) setDraft(initial);
  }, [visible, initial]);

  const priceCents = useMemo(() => moneyToCents(draft.priceText || "0"), [draft.priceText]);

  const canSubmit =
    draft.name.trim().length > 0 && priceCents > 0 && isValidHex(draft.color);

  const set = <K extends keyof SubscriptionDraft>(k: K, v: SubscriptionDraft[K]) =>
    setDraft((d) => ({ ...d, [k]: v }));

  const textColor = contrastText(draft.color);
  const subColor = subText(draft.color);
  const phColor = placeholderText(draft.color);

  const remindLabel =
    draft.remindDay == null
      ? t("remindNever")
      : t("remindEveryMonthOn", { day: draft.remindDay });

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

        <Text style={styles.headerTitle}>
          {mode === "edit" ? t("editSubscription") : t("newSubscription")}
        </Text>

        <View style={{ width: 44 }} />
      </View>

      {/* Card + Actions */}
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
              {draft.iconType === "ion" && draft.iconValue ? (
                <Ionicons name={draft.iconValue as any} size={26} color="#111827" />
              ) : draft.iconType === "url" && draft.iconValue ? (
                <Ionicons name="image-outline" size={26} color="#111827" />
              ) : (
                <Ionicons name="add" size={26} color="#111827" />
              )}

              {allowIconEdit &&
              draft.name.trim() === "" &&
              (!draft.iconValue || draft.iconType === "none") ? (
                <Text style={styles.addIconHint}>{t("addIcon")}</Text>
              ) : null}
            </Pressable>

            <View style={styles.currencyBox}>
              <Text style={[styles.currency, { color: subColor }]}>{t("currencySymbol")}</Text>
              <TextInput
                value={draft.priceText}
                onChangeText={(t2) => set("priceText", t2.replace(/[^0-9.]/g, ""))}
                placeholder="0"
                placeholderTextColor={phColor}
                keyboardType="decimal-pad"
                style={[styles.priceInput, { color: textColor }]}
              />
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: subColor }]} />

          <Row label={t("name")} labelColor={subColor}>
            <TextInput
              value={draft.name}
              onChangeText={(t2) => set("name", t2)}
              placeholder={t("name")}
              placeholderTextColor={phColor}
              style={[styles.rowInput, { color: textColor }]}
            />
          </Row>

          <Row label={t("description")} labelColor={subColor}>
            <TextInput
              value={draft.description}
              onChangeText={(t2) => set("description", t2)}
              placeholder={t("description")}
              placeholderTextColor={phColor}
              style={[styles.rowInput, { color: textColor }]}
            />
          </Row>

          {showMore ? (
            <>
              {/* Color opens picker modal (no hex code shown) */}
              <Row label={t("pickColor")} labelColor={subColor}>
                <Pressable
                  onPress={onOpenColorPicker}
                  style={({ pressed }) => [
                    styles.colorChipWrap,
                    pressed && { opacity: 0.85 },
                  ]}
                >
                  <View style={[styles.colorChip, { backgroundColor: draft.color }]} />
                </Pressable>
              </Row>

              {/* Remind day-of-month picker */}
              <Row label={t("remindMe")} labelColor={subColor}>
                <Pressable
                  onPress={() => setDayPickerOpen(true)}
                  style={({ pressed }) => [
                    styles.remindBtn,
                    pressed && { opacity: 0.9 },
                    { borderColor: subColor },
                  ]}
                >
                  <Text style={[styles.remindText, { color: textColor }]}>
                    {remindLabel}
                  </Text>
                </Pressable>
              </Row>
            </>
          ) : null}

          <Pressable
            onPress={() => setShowMore((v) => !v)}
            style={styles.moreBtn}
          >
            <Text style={[styles.moreText, { color: subColor }]}>
              {showMore ? "FEWER OPTIONS" : "MORE OPTIONS"}
            </Text>
            <Ionicons
              name={showMore ? "chevron-up" : "chevron-down"}
              size={18}
              color={subColor}
            />
          </Pressable>
        </View>

        {/* ✅ Primary Add/Save button ABOVE cancel */}
        <Pressable
          onPress={() => {
            if (!canSubmit) return;
            onSubmit({
              providerId: draft.providerId,
              name: draft.name.trim(),
              description: draft.description.trim() ? draft.description.trim() : null,
              priceCents,
              remindDay: draft.remindDay,
              color: draft.color,
              iconType: draft.iconType,
              iconValue: draft.iconValue,
            });
          }}
          style={({ pressed }) => [
            styles.primaryBtn,
            !canSubmit && { opacity: 0.35 },
            pressed && canSubmit && { opacity: 0.85 },
          ]}
        >
          <Text style={styles.primaryText}>
            {mode === "edit" ? t("save") : t("add")}
          </Text>
        </Pressable>

        {/* Optional Delete in edit mode */}
        {mode === "edit" && onDelete ? (
          <Pressable
            onPress={onDelete}
            style={({ pressed }) => [styles.deleteBtn, pressed && { opacity: 0.85 }]}
          >
            <Text style={styles.deleteText}>{t("delete")}</Text>
          </Pressable>
        ) : null}

        {/* Cancel */}
        <Pressable
          onPress={onBack}
          style={({ pressed }) => [styles.cancelBtn, pressed && { opacity: 0.85 }]}
        >
          <Text style={styles.cancelText}>{t("cancel")}</Text>
        </Pressable>
      </View>

      {/* Day-of-month picker */}
      <Modal visible={dayPickerOpen} transparent animationType="fade">
        <Pressable style={styles.pickerBackdrop} onPress={() => setDayPickerOpen(false)}>
          <View />
        </Pressable>

        <View style={styles.pickerSheet}>
          <Text style={styles.pickerTitle}>{t("remindMe")}</Text>

          <FlatList
            data={[null, ...Array.from({ length: 31 }, (_, i) => i + 1)]}
            keyExtractor={(v) => (v == null ? "never" : String(v))}
            renderItem={({ item }) => {
              const selected = draft.remindDay === item;
              const label =
                item == null ? t("remindNever") : t("remindEveryMonthOn", { day: item });
              return (
                <Pressable
                  onPress={() => {
                    set("remindDay", item as any);
                    setDayPickerOpen(false);
                  }}
                  style={({ pressed }) => [
                    styles.pickerRow,
                    pressed && { opacity: 0.85 },
                    selected && { backgroundColor: "rgba(17,24,39,0.06)" },
                  ]}
                >
                  <Text style={styles.pickerRowText}>{label}</Text>
                  {selected ? (
                    <Ionicons name="checkmark" size={20} color="#111827" />
                  ) : (
                    <View style={{ width: 20 }} />
                  )}
                </Pressable>
              );
            }}
            ItemSeparatorComponent={() => <View style={styles.pickerSep} />}
          />
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

function Row({
  label,
  children,
  labelColor,
}: {
  label: string;
  children: React.ReactNode;
  labelColor: string;
}) {
  return (
    <View style={styles.row}>
      <Text style={[styles.rowLabel, { color: labelColor }]}>{label}</Text>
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
  },
  headerTitle: { fontSize: 17, fontWeight: "900", color: "#111827" },

  cardWrap: { flex: 1, paddingHorizontal: 16, paddingTop: 8 },
  card: {
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.08)",
  },

  cardTop: { flexDirection: "row", alignItems: "center", gap: 12 },
  iconSlot: {
    width: 54,
    height: 54,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.92)",
    alignItems: "center",
    justifyContent: "center",
  },
  addIconHint: {
    position: "absolute",
    bottom: 6,
    fontSize: 10,
    fontWeight: "900",
    color: "#111827",
    textAlign: "center",
  },

  currencyBox: { flex: 1, flexDirection: "row", alignItems: "baseline" },
  currency: { fontSize: 20, fontWeight: "900", marginRight: 6 },
  priceInput: { fontSize: 34, fontWeight: "900", paddingVertical: 0, flex: 1 },

  divider: { height: 1, marginVertical: 14, opacity: 0.25 },

  row: { flexDirection: "row", alignItems: "center", paddingVertical: 8 },
  rowLabel: { fontSize: 13, fontWeight: "900" },
  rowRight: { minWidth: 180, alignItems: "flex-end" },
  rowInput: {
    fontSize: 16,
    fontWeight: "800",
    paddingVertical: 4,
    paddingHorizontal: 0,
    textAlign: "right",
  },

  colorChipWrap: { flexDirection: "row", alignItems: "center" },
  colorChip: {
    width: 26,
    height: 26,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.15)",
  },

  remindBtn: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: "rgba(255,255,255,0.10)",
  },
  remindText: { fontSize: 14, fontWeight: "900" },

  moreBtn: {
    marginTop: 12,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.12)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  moreText: { fontSize: 12, fontWeight: "900" },

  primaryBtn: {
    marginTop: 14,
    height: 52,
    borderRadius: 16,
    backgroundColor: "#111827",
    alignItems: "center",
    justifyContent: "center",
  },
  primaryText: { fontSize: 16, fontWeight: "900", color: "#FFFFFF" },

  deleteBtn: {
    marginTop: 10,
    height: 48,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  deleteText: { fontSize: 15, fontWeight: "900", color: "#B91C1C" },

  cancelBtn: {
    marginTop: 10,
    height: 52,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  cancelText: { fontSize: 16, fontWeight: "900", color: "#111827" },

  pickerBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.25)",
  },
  pickerSheet: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 28,
    maxHeight: 420,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.08)",
    paddingTop: 14,
    overflow: "hidden",
  },
  pickerTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: "#111827",
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  pickerRow: {
    height: 52,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  pickerRowText: { fontSize: 15, fontWeight: "800", color: "#111827" },
  pickerSep: { height: 1, backgroundColor: "rgba(0,0,0,0.06)" },
});
