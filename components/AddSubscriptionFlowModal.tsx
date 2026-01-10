import { Ionicons } from "@expo/vector-icons";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { Provider, providers } from "../data/providers";
import { loadCustomProviders, type CustomProvider } from "../utils/customProviders";
import { t } from "../utils/i18n";
import ColorPickerModal from "./ColorPickerModal";
import IconPickerModal from "./IconPickerModal";
import ProviderRow from "./ProviderRow";
import SubscriptionEditorCard, { type SubscriptionDraft } from "./SubscriptionEditorCard";

const makeCustomId = () => `custom-${Date.now()}-${Math.random().toString(16).slice(2)}`;

export default function AddSubscriptionFlowModal({
  visible,
  onClose,
  onSave,
}: {
  visible: boolean;
  onClose: () => void;
  onSave: (payload: {
    providerId?: string | null;
    name: string;
    description: string | null;
    priceCents: number;
    remindDay: number | null;
    color: string;
    iconType: "url" | "ion" | "none";
    iconValue: string;
  }) => void;
}) {
  const [tab, setTab] = useState<"popular" | "customs">("popular");
  const [customs, setCustoms] = useState<CustomProvider[]>([]);
  const [width, setWidth] = useState(0);

  const anim = useRef(new Animated.Value(0)).current;
  const [editorInitial, setEditorInitial] = useState<SubscriptionDraft | null>(null);
  const [allowIconEdit, setAllowIconEdit] = useState(false);
  const [iconPickerOpen, setIconPickerOpen] = useState(false);
  const [colorPickerOpen, setColorPickerOpen] = useState(false);

  const list: Provider[] = useMemo(() => {
    if (tab === "popular") return providers.filter((p) => p.popular);
    // Customs tab shows custom providers (templates). We map them into Provider-like rows.
    return customs.map((c) => ({
      id: c.id,
      name: c.name,
      color: c.color,
      iconUrl: c.iconType === "url" ? c.iconValue : "",
      popular: false,
    }));
  }, [tab, customs]);

  useEffect(() => {
    if (!visible) return;
    (async () => {
      const loaded = await loadCustomProviders();
      setCustoms(loaded);
    })();
  }, [visible]);

  useEffect(() => {
    if (!visible) {
      setTab("popular");
      anim.setValue(0);
      setEditorInitial(null);
      setAllowIconEdit(false);
      setIconPickerOpen(false);
      setColorPickerOpen(false);
      setWidth(0);
    }
  }, [visible, anim]);

  const goTo = (to: 0 | 1) => {
    Animated.timing(anim, {
      toValue: to,
      duration: 220,
      useNativeDriver: true,
    }).start();
  };

  const openFromProvider = (p: Provider) => {
    // If it's a custom provider row (id starts with custom-), pull original custom provider info.
    const cp = customs.find((x) => x.id === p.id);

    setAllowIconEdit(true);

    const initial: SubscriptionDraft = {
      providerId: cp ? null : p.id, // predefined providers keep providerId
      name: p.name,
      description: "",
      priceText: "",
      remindDay: null,
      color: cp?.color ?? p.color ?? "#FFFFFF",
      iconType: cp
        ? cp.iconType
        : "url",
      iconValue: cp
        ? cp.iconValue
        : p.iconUrl,
    };

    // If custom provider has no icon, editor should start without one.
    if (cp?.iconType === "none") {
      initial.iconType = "none";
      initial.iconValue = "";
    }

    setEditorInitial(initial);
    goTo(1);
  };

  const openCustom = () => {
    setAllowIconEdit(true);
    setEditorInitial({
      providerId: null,
      name: "",
      description: "",
      priceText: "",
      remindDay: null,
      color: "#FFFFFF",
      iconType: "none",
      iconValue: "",
    });
    goTo(1);
  };

  const backToList = () => {
    setIconPickerOpen(false);
    setColorPickerOpen(false);
    goTo(0);
  };

  const translateX = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -1],
  });

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.safe}>
        <View
          style={styles.container}
          onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        >
          <Animated.View
            style={[
              styles.slider,
              {
                width: width * 2,
                transform: [{ translateX: Animated.multiply(translateX, width) }],
              },
            ]}
          >
            {/* PAGE 1: Provider list */}
            <View style={[styles.page, { width }]}>
              <View style={styles.listHeader}>
                <Pressable onPress={onClose} hitSlop={10}>
                  <Ionicons name="chevron-down" size={26} color="#6B7280" />
                </Pressable>
                <Text style={styles.title}>{t("addSubscription")}</Text>
                <View style={{ width: 22 }} />
              </View>

              <View style={styles.tabs}>
                <Pressable onPress={() => setTab("popular")} style={styles.tabBtn}>
                  <Text
                    style={[
                      styles.tabText,
                      tab === "popular" && styles.tabTextActive,
                    ]}
                  >
                    {t("popular")}
                  </Text>
                </Pressable>

                <Pressable onPress={() => setTab("customs")} style={styles.tabBtn}>
                  <Text
                    style={[
                      styles.tabText,
                      tab === "customs" && styles.tabTextActive,
                    ]}
                  >
                    {t("customs")}
                  </Text>
                </Pressable>
              </View>

              <FlatList
                data={list}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 120 }}
                renderItem={({ item }) => (
                  <ProviderRow item={item} onAdd={() => openFromProvider(item)} />
                )}
              />

              <View style={styles.footer}>
                <Pressable
                  onPress={openCustom}
                  style={({ pressed }) => [styles.customBtn, pressed && { opacity: 0.9 }]}
                >
                  <Ionicons name="add-circle-outline" size={20} color="#111827" />
                  <Text style={styles.customText}>{t("createCustomSubscription")}</Text>
                </Pressable>
              </View>
            </View>

            {/* PAGE 2: Editor */}
            <View style={[styles.page, { width, backgroundColor: "#F3F4F6" }]}>
              {editorInitial ? (
                <SubscriptionEditorCard
                  visible={true}
                  mode="add"
                  initial={editorInitial}
                  allowIconEdit={allowIconEdit}
                  onBack={backToList}
                  onOpenIconPicker={() => setIconPickerOpen(true)}
                  onOpenColorPicker={() => setColorPickerOpen(true)}
                  onSubmit={(payload) => {
                    onSave(payload);
                    onClose();
                  }}
                />
              ) : null}
            </View>
          </Animated.View>

          {/* Icon picker */}
          <IconPickerModal
            visible={iconPickerOpen}
            onClose={() => setIconPickerOpen(false)}
            onPick={(name) => {
              setEditorInitial((prev) =>
                prev ? { ...prev, iconType: "ion", iconValue: name } : prev
              );
            }}
          />

          {/* Color picker */}
          <ColorPickerModal
            visible={colorPickerOpen}
            initialColor={editorInitial?.color ?? "#FFFFFF"}
            onClose={() => setColorPickerOpen(false)}
            onPick={(hex) => {
              setEditorInitial((prev) => (prev ? { ...prev, color: hex } : prev));
            }}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F3F4F6" },
  container: { flex: 1, backgroundColor: "#F3F4F6" },
  slider: { flex: 1, flexDirection: "row" },
  page: { flex: 1, backgroundColor: "#F3F4F6" },

  listHeader: {
    height: 56,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: { fontSize: 17, fontWeight: "900", color: "#111827" },

  tabs: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 10,
    paddingBottom: 12,
  },
  tabBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.7)",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.05)",
  },
  tabText: { fontSize: 14, fontWeight: "900", color: "#6B7280" },
  tabTextActive: { color: "#111827" },

  footer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingBottom: 18,
    paddingTop: 12,
    backgroundColor: "#F3F4F6",
  },
  customBtn: {
    height: 52,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.06)",
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  customText: { fontSize: 15, fontWeight: "900", color: "#111827" },
});
