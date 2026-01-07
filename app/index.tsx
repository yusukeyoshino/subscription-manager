import { desc } from "drizzle-orm";
import { useEffect, useMemo, useState } from "react";
import { Alert, FlatList, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import AddSubscriptionFlowModal from "../components/AddSubscriptionFlowModal";
import FooterBar from "../components/FooterBar";
import SubscriptionRow from "../components/SubscriptionRow";

import { db } from "../db/client";
import { runMigrations } from "../db/migrations";
import { subscriptions, type SubscriptionRow as SubRow } from "../db/schema";
import { centsToMoney } from "../utils/money";

const now = () => Date.now();
const makeId = () => `${Date.now()}-${Math.random().toString(16).slice(2)}`;

export default function Index() {
  const [ready, setReady] = useState(false);
  const [rows, setRows] = useState<SubRow[]>([]);
  const [addOpen, setAddOpen] = useState(false);

  useEffect(() => {
    (async () => {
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
    () => rows.reduce((s, r) => s + (r.priceCents ?? 0), 0),
    [rows]
  );

  const seedIfEmpty = async () => {
    if (rows.length > 0) return;

    const seeds = [
      {
        name: "Netflix",
        iconUrl: "https://cdn.simpleicons.org/netflix/E50914",
        color: "#E50914",
        priceCents: 1549,
      },
      {
        name: "Apple Music",
        iconUrl: "https://cdn.simpleicons.org/applemusic/111111",
        color: "#111111",
        priceCents: 1099,
      },
      {
        name: "Spotify",
        iconUrl: "https://cdn.simpleicons.org/spotify/1DB954",
        color: "#1DB954",
        priceCents: 1099,
      },
      {
        name: "PlayStation Plus",
        iconUrl: "https://cdn.simpleicons.org/playstation/003791",
        color: "#003791",
        priceCents: 999,
      },
      {
        name: "Amazon Prime",
        iconUrl: "https://cdn.simpleicons.org/amazonprime/00A8E1",
        color: "#00A8E1",
        priceCents: 1499,
      },
    ];

    for (const s of seeds) {
      await db.insert(subscriptions).values({
        id: makeId(),
        providerId: null,
        name: s.name,
        description: null,
        priceCents: s.priceCents,
        remindDay: null,
        color: s.color,
        iconType: "url",
        iconValue: s.iconUrl,
        createdAt: now(),
        updatedAt: now(),
      });
    }
    await refresh();
  };

  useEffect(() => {
    if (ready) seedIfEmpty();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  if (!ready) return null;

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <View style={styles.screen}>
        {/* top 1/3 */}
        <View style={styles.top}>
          <Text style={styles.topLabel}>Total spending</Text>
          <Text style={styles.total}>{centsToMoney(totalCents)}</Text>
          <Text style={styles.subLabel}>{rows.length} subscriptions</Text>
        </View>

        {/* list */}
        <View style={styles.listArea}>
          <FlatList
            data={rows}
            keyExtractor={(i) => i.id}
            contentContainerStyle={{ paddingTop: 8, paddingBottom: 12 }}
            renderItem={({ item }) => <SubscriptionRow item={item} />}
            showsVerticalScrollIndicator={false}
          />
        </View>

        {/* footer */}
        <FooterBar
          onAdd={() => setAddOpen(true)}
          onSettings={() =>
            Alert.alert("Settings", "Hook up settings screen here.")
          }
        />

        <AddSubscriptionFlowModal
          visible={addOpen}
          onClose={() => setAddOpen(false)}
          onSave={async (payload) => {
            await db.insert(subscriptions).values({
              id: makeId(),
              providerId: payload.providerId ?? null,
              name: payload.name,
              description: payload.description,
              priceCents: payload.priceCents,
              remindDay: payload.remindDay,
              color: payload.color,
              iconType: payload.iconType,
              iconValue: payload.iconValue,
              createdAt: now(),
              updatedAt: now(),
            });
            await refresh();
          }}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F3F4F6" },
  screen: { flex: 1, backgroundColor: "#F3F4F6" },

  top: { flex: 1, paddingHorizontal: 16, justifyContent: "center" },
  topLabel: {
    fontSize: 14,
    fontWeight: "900",
    color: "#6B7280",
    marginBottom: 10,
  },
  total: { fontSize: 44, fontWeight: "900", color: "#111827" },
  subLabel: { fontSize: 14, fontWeight: "800", color: "#9CA3AF", marginTop: 8 },

  listArea: { flex: 2, paddingHorizontal: 16 },
});
