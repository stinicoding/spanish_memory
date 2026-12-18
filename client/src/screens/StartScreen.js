import { useEffect, useRef, useState } from "react";
import { Animated, Easing, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { MosaicBack, MosaicBand } from "../components/Mosaic";
import { colors } from "../theme";

const GREETING_MS = 3800;  // total time before the menu appears, including the flip
const FACE_DOWN_MS = 700;  // how long the card stays face down first
const HALF_FLIP_MS = 350;  // each half of the flip

// Greets the user first, then shows the main menu.
// App.js remembers "greeted", so coming back from the game goes straight to the menu.
export default function StartScreen({ user, greeted, onGreeted, onStartGame, onShowLeaderboard, onLogout }) {
  if (!greeted) return <Greeting name={user.name} onDone={onGreeted} />;

  return (
    <View style={{ flex: 1 }}>
      <MosaicBand seed={3} height={14} />
      <ScrollView contentContainerStyle={styles.screen}>
        <View style={styles.logo}><MosaicBack seed={42} /></View>
        <Text style={styles.title}>Memoria{"\n"}Barcelona</Text>

        <View style={styles.menu}>
          <MenuButton label="Start game" color={colors.red} onPress={onStartGame} />
          <MenuButton label="Leaderboard" color={colors.sea} onPress={onShowLeaderboard} />
          {/* TODO: dictionary with the words already learned in the game */}
          <MenuButton label="Dictionary" color={colors.olive} disabled />
          <MenuButton label="Logout" color={colors.terracotta} onPress={onLogout} />
        </View>
      </ScrollView>
    </View>
  );
}

// A big memory card that starts face down and flips over to show the greeting
function Greeting({ name, onDone }) {
  const { width, height } = useWindowDimensions();
  const cardWidth = Math.min(320, width - 64, (height - 120) / 1.4);
  const [showFront, setShowFront] = useState(false);
  const scaleX = useRef(new Animated.Value(1)).current;

  // Same flip as in MemoryCard: narrow the card, swap the face, widen it again
  useEffect(() => {
    const narrow = Animated.timing(scaleX, {
      toValue: 0.01, // not exactly 0: a zero scale can make the view vanish on some devices
      duration: HALF_FLIP_MS,
      delay: FACE_DOWN_MS,
      easing: Easing.in(Easing.quad),
      useNativeDriver: true,
    });
    const widen = Animated.timing(scaleX, {
      toValue: 1,
      duration: HALF_FLIP_MS,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    });
    narrow.start(({ finished }) => {
      if (!finished) return; // the player skipped the greeting
      setShowFront(true);
      widen.start();
    });
    const timer = setTimeout(onDone, GREETING_MS);
    return () => {
      clearTimeout(timer);
      narrow.stop();
      widen.stop();
    };
  }, [scaleX, onDone]);

  // Shrink long names so they don't break in the middle
  const longest = Math.max(...name.split(" ").map((part) => part.length));
  const nameSize = Math.min(44, (cardWidth - 48) / (longest * 0.68));

  return (
    <Pressable style={styles.greeting} onPress={onDone} accessibilityLabel={`¡Hola, ${name}!`} accessibilityHint="Tap to skip">
      <Animated.View
        style={[
          styles.card,
          { width: cardWidth, height: cardWidth * 1.4, transform: [{ scaleX }] },
          showFront && styles.cardFront,
        ]}
      >
        {showFront ? (
          <>
            <MosaicBand seed={11} height={18} />
            <View style={styles.cardText}>
              <Text style={styles.hola}>¡Hola,</Text>
              <Text style={[styles.name, { fontSize: nameSize }]}>{name}!</Text>
              <Text style={styles.subtitle}>Welcome to Memoria Barcelona</Text>
            </View>
            <MosaicBand seed={12} height={18} />
          </>
        ) : (
          <MosaicBack seed={42} />
        )}
      </Animated.View>
    </Pressable>
  );
}

function MenuButton({ label, color, onPress, disabled = false }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: color },
        pressed && styles.pressed,
      ]}
    >
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  greeting: { flex: 1, alignItems: "center", justifyContent: "center" },
  card: { borderRadius: 24, overflow: "hidden", borderWidth: 4, borderColor: colors.red, backgroundColor: colors.cream },
  cardFront: { backgroundColor: "#FFFDF8" },
  cardText: { flex: 1, justifyContent: "center", paddingHorizontal: 20 },
  hola: { fontSize: 34, fontWeight: "900", color: colors.sea, textAlign: "center" },
  name: { fontWeight: "900", color: colors.red, textAlign: "center" },
  subtitle: { fontSize: 16, color: colors.muted, textAlign: "center", marginTop: 16 },
  screen: { flexGrow: 1, justifyContent: "center", padding: 24 },
  logo: { width: 70, height: 98, alignSelf: "center", borderRadius: 10, overflow: "hidden", marginBottom: 16 },
  title: { fontSize: 34, fontWeight: "900", color: colors.sea, textAlign: "center", lineHeight: 38 },
  menu: { width: "100%", maxWidth: 360, alignSelf: "center", gap: 12, marginTop: 32 },
  button: { borderRadius: 10, padding: 16, alignItems: "center" },
  pressed: { opacity: 0.8 },
  buttonText: { color: "#fff", fontWeight: "800", fontSize: 18 },
});
