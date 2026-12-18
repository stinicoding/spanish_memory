import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import Header, { HeaderButton } from "../components/Header";
import MemoryCard from "../components/MemoryCard";
import WordInfoModal from "../components/WordInfoModal";
import { MosaicBand } from "../components/Mosaic";
import { api } from "../api";
import { buildDeck, formatTime, isPair } from "../game/logic";
import { useSounds } from "../sounds";
import { colors } from "../theme";

const COLUMNS = 4;
const FLIP_BACK_MS = 2000; // how long a wrong pair stays face up

export default function GameScreen({
  user,
  onShowMenu,
  onShowLeaderboard,
  onLogout,
}) {
  const play = useSounds();
  const { width } = useWindowDimensions();
  const cardWidth = Math.min(110, (width - 32) / COLUMNS - 8);

  const [phase, setPhase] = useState("loading"); // loading | playing | done | error
  const [gameId, setGameId] = useState(null);
  const [deck, setDeck] = useState([]);
  const [open, setOpen] = useState([]); // keys of the currently open (not yet matched) cards
  const [matched, setMatched] = useState(new Set()); // pairIds of the matched pairs
  const [moves, setMoves] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [infoWord, setInfoWord] = useState(null);

  //console.log("deck:", deck.map((c) => `${c.lang}:${c.text}`).join(", "));

  const startRef = useRef(0);
  const flipBackTimer = useRef(null);

  const startGame = useCallback(async () => {
    clearTimeout(flipBackTimer.current);
    setPhase("loading");
    setOpen([]);
    setMatched(new Set());
    setMoves(0);
    setElapsed(0);
    setResult(null);
    try {
      const { gameId, words } = await api.startGame();
      //console.log("gameId:", gameId);
      //console.log("words:", words.map((w) => `${w.es} / ${w.en}`).join(", "));
      setGameId(gameId);
      setDeck(buildDeck(words));
      startRef.current = Date.now();
      setPhase("playing");
    } catch (e) {
      if (e.status === 401) return onLogout();
      setError(e.message);
      setPhase("error");
    }
  }, [onLogout]);

  useEffect(() => {
    startGame();
    return () => clearTimeout(flipBackTimer.current);
  }, [startGame]);

  // Display clock. The official leaderboard time is measured by the server.
  useEffect(() => {
    if (phase !== "playing") return;
    const id = setInterval(
      () => setElapsed(Date.now() - startRef.current),
      100,
    );
    return () => clearInterval(id);
  }, [phase]);

  function scheduleFlipBack() {
    clearTimeout(flipBackTimer.current);
    flipBackTimer.current = setTimeout(() => setOpen([]), FLIP_BACK_MS);
  }

  async function finish(finalMoves) {
    setPhase("done");
    setElapsed(Date.now() - startRef.current);
    play("win");
    try {
      setResult(await api.finishGame(gameId, finalMoves));
    } catch (e) {
      setResult({ error: e.message });
    }
  }

  function handlePress(card) {
    if (
      phase !== "playing" ||
      matched.has(card.pairId) ||
      open.includes(card.key)
    )
      return;
    // Two wrong cards are still showing: wait until they flip back
    if (open.length === 2) return;

    play("flip");
    const next = [...open, card.key];
    setOpen(next);
    if (next.length < 2) return;

    const newMoves = moves + 1;
    setMoves(newMoves);
    const [a, b] = next.map((key) => deck.find((c) => c.key === key));

    if (isPair(a, b)) {
      const nowMatched = new Set(matched).add(a.pairId);
      setMatched(nowMatched);
      setOpen([]);
      setTimeout(() => play("match"), 150);
      if (nowMatched.size === deck.length / 2)
        setTimeout(() => finish(newMoves), 500);
    } else {
      setTimeout(() => play("miss"), 350);
      scheduleFlipBack();
    }
  }

  function openInfo(word) {
    clearTimeout(flipBackTimer.current); // open cards stay open while the explanation is showing
    setInfoWord(word);
  }

  function closeInfo() {
    setInfoWord(null);
    if (open.length === 2) scheduleFlipBack();
  }

  return (
    <View style={{ flex: 1 }}>
      <Header
        title="Memoria Barcelona"
        subtitle={`Hola, ${user.name}`}
        actions={
          <>
            <HeaderButton label="Home" onPress={onShowMenu} />
            <HeaderButton label="Leaderboard" onPress={onShowLeaderboard} />
            <HeaderButton label="Logout" onPress={onLogout} />
          </>
        }
      />

      <View style={styles.stats}>
        <Stat label="Time" value={formatTime(elapsed)} />
        <Stat label="Moves" value={moves} />
        <Stat label="Pairs" value={`${matched.size}/${deck.length / 2 || 8}`} />
      </View>

      {phase === "loading" && (
        <ActivityIndicator
          style={{ marginTop: 60 }}
          size="large"
          color={colors.sea}
        />
      )}
      {phase === "error" && (
        <View style={styles.center}>
          <Text style={styles.error}>{error}</Text>
          <PrimaryButton label="Try again" onPress={startGame} />
        </View>
      )}

      {(phase === "playing" || phase === "done") && (
        <ScrollView contentContainerStyle={styles.board}>
          {deck.map((card) => {
            const isMatched = matched.has(card.pairId);
            return (
              <MemoryCard
                key={card.key}
                card={card}
                width={cardWidth}
                faceUp={isMatched || open.includes(card.key)}
                matched={isMatched}
                onPress={() => handlePress(card)}
                onInfo={() => openInfo(card.word)}
              />
            );
          })}
          <Text style={styles.tip}>
            Tip: Tap the yellow ? on a Spanish card to see its explanation and
            the words used in other countries.
          </Text>
        </ScrollView>
      )}

      {phase === "done" && (
        <View style={styles.overlay}>
          <View style={styles.resultCard}>
            <MosaicBand seed={99} height={14} />
            <View style={{ padding: 20, alignItems: "center" }}>
              <Text style={styles.ole}>¡Olé!</Text>
              {!result && <ActivityIndicator color={colors.sea} />}
              {result?.error && (
                <Text style={styles.error}>{result.error}</Text>
              )}
              {result && !result.error && (
                <>
                  <Text style={styles.bigTime}>
                    {formatTime(result.durationMs)}
                  </Text>
                  <Text style={styles.resultText}>{moves} moves</Text>
                  <Text style={styles.resultText}>
                    {result.isNewBest
                      ? "🎉 New personal best!"
                      : `Your best time: ${formatTime(result.bestMs)}`}
                  </Text>
                </>
              )}
              <View style={{ flexDirection: "row", gap: 10, marginTop: 18 }}>
                <PrimaryButton label="Play again" onPress={startGame} />
                <PrimaryButton
                  label="Leaderboard"
                  color={colors.sea}
                  onPress={onShowLeaderboard}
                />
              </View>
            </View>
          </View>
        </View>
      )}

      <WordInfoModal word={infoWord} onClose={closeInfo} />
    </View>
  );
}

function Stat({ label, value }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

function PrimaryButton({ label, onPress, color = colors.red }) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.button, { backgroundColor: color }]}
    >
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  stats: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginHorizontal: 16,
    marginBottom: 6,
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingVertical: 8,
  },
  stat: { alignItems: "center" },
  statLabel: {
    fontSize: 11,
    fontWeight: "800",
    color: colors.muted,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  statValue: {
    fontSize: 20,
    fontWeight: "800",
    color: colors.ink,
    fontVariant: ["tabular-nums"],
  },
  board: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    padding: 12,
  },
  tip: {
    width: "100%",
    textAlign: "center",
    color: colors.muted,
    fontSize: 12,
    marginTop: 10,
    paddingHorizontal: 20,
  },
  center: { alignItems: "center", padding: 24, gap: 12 },
  error: { color: colors.red, fontWeight: "600", textAlign: "center" },
  overlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "rgba(30,42,58,0.55)",
    justifyContent: "center",
    padding: 28,
  },
  resultCard: {
    backgroundColor: "#FFFDF8",
    borderRadius: 16,
    overflow: "hidden",
  },
  ole: { fontSize: 34, fontWeight: "900", color: colors.red },
  bigTime: {
    fontSize: 44,
    fontWeight: "900",
    color: colors.sea,
    fontVariant: ["tabular-nums"],
    marginVertical: 6,
  },
  resultText: { fontSize: 16, color: colors.ink, marginTop: 2 },
  button: { borderRadius: 10, paddingVertical: 12, paddingHorizontal: 20 },
  buttonText: { color: "#fff", fontWeight: "800", fontSize: 16 },
});
