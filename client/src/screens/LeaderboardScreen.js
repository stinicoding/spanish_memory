import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";
import Header, { HeaderButton } from "../components/Header";
import { api } from "../api";
import { formatTime } from "../game/logic";
import { colors } from "../theme";

const MEDALS = ["🥇", "🥈", "🥉"];

export default function LeaderboardScreen({ user, onBack, onShowMenu }) {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      setError("");
      setRows(await api.leaderboard());
    } catch (e) {
      setError(e.message);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function refresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  return (
    <View style={{ flex: 1 }}>
      <Header title="Leaderboard" subtitle="Top 50 · best time per player" right={<>
        <HeaderButton label="Home" onPress={onShowMenu} />
        <HeaderButton label="Play" onPress={onBack} />
      </>} />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {!rows && !error ? <ActivityIndicator style={{ marginTop: 40 }} color={colors.sea} /> : (
        <FlatList
          data={rows || []}
          keyExtractor={(r) => String(r.userId)}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
          ListEmptyComponent={<Text style={styles.empty}>No times yet. Be the first!</Text>}
          contentContainerStyle={{ padding: 16, gap: 8 }}
          renderItem={({ item }) => {
            const me = item.userId === user.id;
            return (
              <View style={[styles.row, me && styles.me]}>
                <Text style={styles.rank}>{MEDALS[item.rank - 1] || item.rank}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>{item.name}{me ? " (you)" : ""}</Text>
                  <Text style={styles.meta}>{item.games} {item.games === 1 ? "game" : "games"}{item.moves ? ` · ${item.moves} moves` : ""}</Text>
                </View>
                <Text style={styles.time}>{formatTime(item.bestMs)}</Text>
              </View>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderRadius: 10, padding: 12, gap: 12,
    borderLeftWidth: 5, borderLeftColor: colors.turquoise },
  me: { borderLeftColor: colors.red, backgroundColor: "#FFF4E0" },
  rank: { width: 30, fontSize: 18, fontWeight: "800", color: colors.sea, textAlign: "center" },
  name: { fontSize: 16, fontWeight: "700", color: colors.ink },
  meta: { fontSize: 12, color: colors.muted },
  time: { fontSize: 18, fontWeight: "800", color: colors.ink, fontVariant: ["tabular-nums"] },
  empty: { textAlign: "center", color: colors.muted, marginTop: 40 },
  error: { color: colors.red, padding: 16 },
});
