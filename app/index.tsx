import { desc, eq } from "drizzle-orm";
import { useEffect, useMemo, useState } from "react";
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { GestureHandlerRootView, Swipeable } from "react-native-gesture-handler";

import AddSubscriptionFlowModal from "../components/AddSubscriptionFlowModal";
import FooterBar from "../components/FooterBar";
import SubscriptionEditorCard, { type SubscriptionDraft } from "../components/SubscriptionEditorCard";
import SubscriptionRow from "../components/SubscriptionRow";

import { db } from "../db/client";
import { runMigrations } from "../db/migrations";
import { subscriptions, type SubscriptionRow as SubRow } from "../db/schema";
import { centsToMoney } from "../utils/money";
import { loadLanguage, toggleLanguage, t, getMonthLabel, getLanguage } from "../utils/i18n";
import { scheduleMonthlyReminders, cancelMonthlyReminders } from "../utils/notifications";
import { upsertCustomProvider } from "../utils/customProviders";

const now = () => Date.now();
const makeId = () => `${Date.now()}-${Math.random().toString(16).slice(2)}`;

const makeCustomProviderId = (name: string) => {
  const base = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return base ? `custom-${base}` : `custom-${Date.now()}`;
};

export default function Index() {
  const [ready, setReady] = useState(false);
  const [rows, setRows] = useState<SubRow[]>([]);
  const [addOpen, setAddOpen] = useState(false);

  const [langTick, setLangTick] = useState(0);

  const [editOpen, setEditOpen] = useState(false);
  const [editing, setEditing] = useState<SubRow | null>(null);

  useEffect(() => {
    (async () => {
      await loadLanguage();
      setLangTick((x) => x + 1);

      await runMigrations();
      setReady(true);
      await refresh();
    })();
  }, []);

  const refresh = async () => {
    const data = await db
      .select()
      .from(subscriptions)
      .orderBy(desc(subscriptions.updatedAt));
    setRows(data);
  };

  const totalCents = useMemo(
    () => rows.reduce((sum, r) => sum + (r.priceCents ?? 0), 0),
    [rows]
  );

  const monthTitle = useMemo(() => {
    const lang = getLanguage();
    const month = getMonthLabel(new Date(), lang);
    return t("monthSpending", { month });
  }, [langTick]);

  if (!ready) return null;

  const openEdit = (item: SubRow) => {
    setEditing(item);
    setEditOpen(true);
  };

  const closeEdit = () => {
    setEditOpen(false);
    setEditing(null);
  };

  const toDraft = (r: SubRow): SubscriptionDraft => ({
    providerId: r.providerId ?? null,
    name: r.name ?? "",
    description: r.description ?? "",
    priceText: String((r.priceCents ?? 0) / 100),
    remindDay: r.remindDay ?? null,
    color: r.color ?? "#FFFFFF",
    iconType: (r.iconType as any) ?? "none",
    iconValue: r.iconValue ?? "",
  });

  const deleteSub = async (id: string) => {
    await cancelMonthlyReminders(id);
    await db.delete(subscriptions).where(eq(subscriptions.id, id));
    await refresh();
  };

  const scheduleIfNeeded = async (id: string, name: string, remindDay: number | null) => {
    if (!remindDay) {
      await cancelMonthlyReminders(id);
      return;
    }
    await scheduleMonthlyReminders({
      subId: id,
      name,
      dayOfMonth: remindDay,
      hour: 9,
      minute: 0,
    });
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
        <View style={styles.screen}>
          {/* Header */}
          <View style={styles.top}>
            <Text style={styles.topLabel}>{monthTitle}</Text>
            <Text style={styles.total}>{centsToMoney(totalCents)}</Text>
            <Text style={styles.subLabel}>
              {rows.length} {t("perMonth")}
            </Text>
          </View>

          {/* List */}
          <View style={styles.listArea}>
            <FlatList
              data={rows}
              keyExtractor={(i) => i.id}
              contentContainerStyle={{ paddingTop: 8, paddingBottom: 12 }}
              renderItem={({ item }) => (
                <Swipeable
                  renderRightActions={() => (
                    <View style={styles.rightActions}>
                      <Pressable
                        onPress={() => {
                          Alert.alert(
                            t("confirmDeleteTitle"),
                            t("confirmDeleteMsg"),
                            [
                              { text: t("confirmDeleteNo"), style: "cancel" },
                              {
                                text: t("confirmDeleteYes"),
                                style: "destructive",
                                onPress: () => deleteSub(item.id),
                              },
                            ]
                          );
                        }}
                        style={({ pressed }) => [
                          styles.deleteAction,
                          pressed && { opacity: 0.85 },
                        ]}
                      >
                        <Text style={styles.deleteActionText}>{t("delete")}</Text>
                      </Pressable>
                    </View>
                  )}
                >
                  <SubscriptionRow item={item} onPress={() => openEdit(item)} />
                </Swipeable>
              )}
              showsVerticalScrollIndicator={false}
            />
          </View>

          {/* Footer */}
          <FooterBar
            onAdd={() => setAddOpen(true)}
            onToggleLanguage={async () => {
              await toggleLanguage();
              setLangTick((x) => x + 1);
            }}
          />

          {/* Add flow */}
          <AddSubscriptionFlowModal
            visible={addOpen}
            onClose={() => setAddOpen(false)}
            onSave={async (payload) => {
              const id = makeId();

              await db.insert(subscriptions).values({
                id,
                providerId: payload.providerId ?? null,
                name: payload.name,
                description: payload.description,
                priceCents: payload.priceCents,
                remindDay: payload.remindDay,
                color: payload.color,
                iconType: payload.iconType === "none" ? "ion" : payload.iconType, // keep schema compatible
                iconValue: payload.iconType === "none" ? "" : payload.iconValue,
                createdAt: now(),
                updatedAt: now(),
              });

              // Save as reusable custom provider template when providerId is null (custom)
              if (!payload.providerId) {
                await upsertCustomProvider({
                  id: makeCustomProviderId(payload.name),
                  name: payload.name,
                  color: payload.color,
                  iconType: payload.iconType,
                  iconValue: payload.iconValue ?? "",
                });
              }

              await scheduleIfNeeded(id, payload.name, payload.remindDay);
              await refresh();
            }}
          />

          {/* Edit modal */}
          {editing ? (
            <View style={StyleSheet.absoluteFill} pointerEvents={editOpen ? "auto" : "none"}>
              <AddEditOverlay
                visible={editOpen}
                draft={toDraft(editing)}
                allowIconEdit={true}
                onClose={closeEdit}
                onSubmit={async (payload) => {
                  await db
                    .update(subscriptions)
                    .set({
                      providerId: payload.providerId ?? null,
                      name: payload.name,
                      description: payload.description,
                      priceCents: payload.priceCents,
                      remindDay: payload.remindDay,
                      color: payload.color,
                      iconType: payload.iconType === "none" ? "ion" : payload.iconType,
                      iconValue: payload.iconType === "none" ? "" : payload.iconValue,
                      updatedAt: now(),
                    })
                    .where(eq(subscriptions.id, editing.id));

                  // keep template updated for customs too
                  if (!payload.providerId) {
                    await upsertCustomProvider({
                      id: makeCustomProviderId(payload.name),
                      name: payload.name,
                      color: payload.color,
                      iconType: payload.iconType,
                      iconValue: payload.iconValue ?? "",
                    });
                  }

                  await scheduleIfNeeded(editing.id, payload.name, payload.remindDay);
                  await refresh();
                  closeEdit();
                }}
                onDelete={async () => {
                  Alert.alert(
                    t("confirmDeleteTitle"),
                    t("confirmDeleteMsg"),
                    [
                      { text: t("confirmDeleteNo"), style: "cancel" },
                      {
                        text: t("confirmDeleteYes"),
                        style: "destructive",
                        onPress: async () => {
                          await deleteSub(editing.id);
                          closeEdit();
                        },
                      },
                    ]
                  );
                }}
              />
            </View>
          ) : null}
        </View>
      </SafeAreaView>
    </GestureHandlerRootView>
  );
}

function AddEditOverlay({
  visible,
  draft,
  allowIconEdit,
  onClose,
  onSubmit,
  onDelete,
}: {
  visible: boolean;
  draft: SubscriptionDraft;
  allowIconEdit: boolean;
  onClose: () => void;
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
  onDelete: () => void;
}) {
  const [iconPickerOpen, setIconPickerOpen] = useState(false);
  const [colorPickerOpen, setColorPickerOpen] = useState(false);
  const [editorInitial, setEditorInitial] = useState<SubscriptionDraft>(draft);

  useEffect(() => {
    if (visible) setEditorInitial(draft);
  }, [visible, draft]);

  // Lazy-import to avoid circulars
  const IconPickerModal = require("../components/IconPickerModal").default;
  const ColorPickerModal = require("../components/ColorPickerModal").default;

  return (
    <>
      <View style={styles.overlayBackdrop} />
      <View style={styles.overlaySheet}>
        <SubscriptionEditorCard
          visible={visible}
          mode="edit"
          initial={editorInitial}
          allowIconEdit={allowIconEdit}
          onBack={onClose}
          onDelete={onDelete}
          onOpenIconPicker={() => setIconPickerOpen(true)}
          onOpenColorPicker={() => setColorPickerOpen(true)}
          onSubmit={onSubmit}
        />

        <IconPickerModal
          visible={iconPickerOpen}
          onClose={() => setIconPickerOpen(false)}
          onPick={(name: string) =>
            setEditorInitial((prev) => ({ ...prev, iconType: "ion", iconValue: name }))
          }
        />

        <ColorPickerModal
          visible={colorPickerOpen}
          initialColor={editorInitial?.color ?? "#FFFFFF"}
          onClose={() => setColorPickerOpen(false)}
          onPick={(hex: string) =>
            setEditorInitial((prev) => ({ ...prev, color: hex }))
          }
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F3F4F6" },
  screen: { flex: 1, backgroundColor: "#F3F4F6" },

  top: { flex: 1, paddingHorizontal: 16, justifyContent: "center", alignItems: "center" },
  topLabel: {
    fontSize: 16,
    fontWeight: "900",
    color: "#6B7280",
    marginBottom: 10,
    textAlign: "center",
  },
  total: { fontSize: 44, fontWeight: "900", color: "#111827", textAlign: "center" },
  subLabel: {
    fontSize: 14,
    fontWeight: "800",
    color: "#9CA3AF",
    marginTop: 8,
    textAlign: "center",
  },

  listArea: { flex: 2, paddingHorizontal: 16 },

  rightActions: {
    height: 66,
    marginBottom: 12,
    justifyContent: "center",
    alignItems: "flex-end",
  },
  deleteAction: {
    height: 66,
    width: 92,
    borderRadius: 16,
    backgroundColor: "#EF4444",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 10,
  },
  deleteActionText: { color: "#FFFFFF", fontWeight: "900" },

  overlayBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.25)",
  },
  overlaySheet: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#F3F4F6",
  },
});
