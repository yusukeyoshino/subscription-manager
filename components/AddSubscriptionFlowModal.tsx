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
import ColorPickerModal from "./ColorPickerModal";
import IconPickerModal from "./IconPickerModal";
import ProviderRow from "./ProviderRow";
import SubscriptionEditorCard, {
  SubscriptionDraft,
} from "./SubscriptionEditorCard";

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
    iconType: "url" | "ion";
    iconValue: string;
  }) => void;
}) {
  const [tab, setTab] = useState<"popular" | "all">("popular");
  const list = useMemo(
    () => (tab === "popular" ? providers.filter((p) => p.popular) : providers),
    [tab]
  );

  // 0=list, 1=editor
  const anim = useRef(new Animated.Value(0)).current;
  const [width, setWidth] = useState<number>(0);

  const [editorInitial, setEditorInitial] = useState<SubscriptionDraft | null>(
    null
  );
  const [allowIconEdit, setAllowIconEdit] = useState(false);

  const [iconPickerOpen, setIconPickerOpen] = useState(false);
  const [colorPickerOpen, setColorPickerOpen] = useState(false);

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
    Animated.spring(anim, {
      toValue: to,
      useNativeDriver: true,
      damping: 18,
      stiffness: 180,
      mass: 0.85,
    }).start();
  };

  const openFromProvider = (p: Provider) => {
    setAllowIconEdit(false);
    setEditorInitial({
      providerId: p.id,
      iconType: "url",
      iconValue: p.iconUrl,
      color: p.color,
      name: p.name,
      description: "",
      priceText: "0",
      remindDay: null,
    });
    goTo(1);
  };

  const openCustom = () => {
    setAllowIconEdit(true);
    setEditorInitial({
      providerId: null,
      iconType: "ion",
      iconValue: "pricetag-outline",
      color: "#FFFFFF",
      name: "",
      description: "",
      priceText: "0",
      remindDay: null,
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
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.backdrop}>
        <View
          style={styles.sheet}
          onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        >
          {width > 0 ? (
            <Animated.View
              style={[
                styles.slider,
                {
                  width: width * 2,
                  transform: [
                    { translateX: Animated.multiply(translateX, width) },
                  ],
                },
              ]}
            >
              {/* PAGE 1: Provider list */}
              <View style={[styles.page, { width }]}>
                <View style={styles.listHeader}>
                  <Pressable onPress={onClose} hitSlop={10}>
                    <Ionicons name="chevron-down" size={26} color="#6B7280" />
                  </Pressable>
                  <Text style={styles.title}>Add Subscription</Text>
                  <Ionicons name="search" size={22} color="#9CA3AF" />
                </View>

                <View style={styles.tabs}>
                  <Pressable
                    onPress={() => setTab("popular")}
                    style={styles.tabBtn}
                  >
                    <Text
                      style={[
                        styles.tabText,
                        tab === "popular" && styles.tabTextActive,
                      ]}
                    >
                      Popular
                    </Text>
                    {tab === "popular" ? (
                      <View style={styles.tabUnderline} />
                    ) : null}
                  </Pressable>
                  <Pressable
                    onPress={() => setTab("all")}
                    style={styles.tabBtn}
                  >
                    <Text
                      style={[
                        styles.tabText,
                        tab === "all" && styles.tabTextActive,
                      ]}
                    >
                      All
                    </Text>
                    {tab === "all" ? (
                      <View style={styles.tabUnderline} />
                    ) : null}
                  </Pressable>
                </View>

                <FlatList
                  style={{ flex: 1 }}
                  data={list}
                  keyExtractor={(i) => i.id}
                  contentContainerStyle={{ padding: 16, paddingBottom: 140 }}
                  renderItem={({ item }) => (
                    <ProviderRow
                      item={item}
                      onAdd={() => openFromProvider(item)}
                    />
                  )}
                  showsVerticalScrollIndicator={false}
                />

                <View style={styles.createWrap}>
                  <Pressable
                    onPress={openCustom}
                    style={({ pressed }) => [
                      styles.createBtn,
                      pressed && { opacity: 0.85 },
                    ]}
                  >
                    <Text style={styles.createText}>
                      Create custom subscription
                    </Text>
                  </Pressable>
                </View>
              </View>

              {/* PAGE 2: Editor */}
              <View
                style={[styles.page, { width, backgroundColor: "#F3F4F6" }]}
              >
                {editorInitial ? (
                  <SubscriptionEditorCard
                    visible={true}
                    initial={editorInitial}
                    allowIconEdit={allowIconEdit}
                    onBack={backToList}
                    onOpenIconPicker={() => setIconPickerOpen(true)}
                    onOpenColorPicker={() => setColorPickerOpen(true)}
                    onAdd={(payload) => {
                      onSave(payload);
                      onClose();
                    }}
                  />
                ) : null}
              </View>
            </Animated.View>
          ) : null}

          {/* Icon picker */}
          <IconPickerModal
            visible={iconPickerOpen}
            onClose={() => setIconPickerOpen(false)}
            onPick={(iconName) => {
              setEditorInitial((prev) => {
                if (!prev) return prev;
                return { ...prev, iconType: "ion", iconValue: iconName };
              });
              setIconPickerOpen(false);
            }}
          />

          {/* Color picker */}
          <ColorPickerModal
            visible={colorPickerOpen}
            initialColor={editorInitial?.color ?? "#FFFFFF"}
            onClose={() => setColorPickerOpen(false)}
            onPick={(hex) => {
              // ✅ update color live while dragging
              setEditorInitial((prev) =>
                prev ? { ...prev, color: hex } : prev
              );
            }}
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
    height: "92%",
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: "hidden",
  },

  slider: { flex: 1, flexDirection: "row" },
  page: { flex: 1, backgroundColor: "#fff" },

  listHeader: {
    height: 60,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#E5E7EB",
    backgroundColor: "#fff",
  },
  title: { fontSize: 18, fontWeight: "800", color: "#111827" },

  tabs: { flexDirection: "row" },
  tabBtn: { flex: 1, paddingVertical: 14, alignItems: "center" },
  tabText: { fontSize: 18, fontWeight: "800", color: "#9CA3AF" },
  tabTextActive: { color: "#111827" },
  tabUnderline: {
    marginTop: 10,
    height: 3,
    width: "60%",
    backgroundColor: "#111827",
    borderRadius: 2,
  },

  createWrap: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 14,
  },
  createBtn: {
    height: 54,
    borderRadius: 14,
    backgroundColor: "#9CA3AF",
    alignItems: "center",
    justifyContent: "center",
  },
  createText: { color: "#fff", fontSize: 16, fontWeight: "800" },
});
