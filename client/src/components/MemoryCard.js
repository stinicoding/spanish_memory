import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { MosaicBack, MosaicBand } from "./Mosaic";
import { colors } from "../theme";

const ES_BAND = [colors.red, colors.saffron, colors.terracotta];
const EN_BAND = [colors.sea, colors.turquoise, "#3E7CC9"];
const HALF_FLIP_MS = 180; // each half of the flip; the full turn takes twice as long

export default function MemoryCard({
  card,
  faceUp,
  matched,
  width,
  onPress,
  onInfo,
}) {
  // Which face is rendered right now. It switches in the middle of the flip.
  const [showFront, setShowFront] = useState(faceUp);
  const scaleX = useRef(new Animated.Value(1)).current;
  const target = useRef(faceUp);
  const firstRender = useRef(true);
  //console.log("card:", card.text);

  //card: {"key": "6b23edec08787cb8bd423a18-es", "lang": "es", "pairId": "6b23edec08787cb8bd423a18", "seed": 4, "text": "atasco", "word": {"en": "traffic jam", "es": "atasco", "explicacion": "Situación en la que hay tantos coches en la calle que casi no se pueden mover.", "id": "6b23edec08787cb8bd423a18", "variantes": {"AR": "embotellamiento", "CO": "trancón", "ES": "atasco", "MX": "embotellamiento"}}}

  // Turn the card over in place around its vertical center line:
  // 1. narrow it to a thin line, 2. swap the face, 3. widen it again.
  useEffect(() => {
    target.current = faceUp;
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    Animated.timing(scaleX, {
      toValue: 0.01, // not exactly 0: a zero scale can make the view vanish on some devices
      duration: HALF_FLIP_MS,
      easing: Easing.in(Easing.quad),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (!finished) return; // a newer flip took over
      setShowFront(target.current);
      Animated.timing(scaleX, {
        toValue: 1,
        duration: HALF_FLIP_MS,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }).start();
    });
  }, [faceUp, scaleX]);

  const height = width * 1.4;
  const isSpanish = card.lang === "es";
  // Shrink long words so they don't break in the middle
  const longest = Math.max(...card.text.split(" ").map((part) => part.length));
  const fontSize = Math.min(15, (width - 12) / (longest * 0.62));

  return (
    <Pressable
      onPress={onPress}
      disabled={faceUp}
      style={{ width, height, margin: 4 }}
      accessibilityLabel={faceUp ? card.text : "Face-down card"}
    >
      {!showFront ? (
        <Animated.View
          style={[styles.face, styles.back, { transform: [{ scaleX }] }]}
        >
          <MosaicBack seed={card.seed + 3} />
        </Animated.View>
      ) : (
        <Animated.View
          style={[
            styles.face,
            styles.front,
            matched && styles.matched,
            {
              borderColor: isSpanish ? colors.red : colors.sea,
              transform: [{ scaleX }],
            },
          ]}
        >
          <MosaicBand
            seed={card.seed + 11}
            palette={isSpanish ? ES_BAND : EN_BAND}
            height={8}
          />
          <Text
            style={[
              styles.lang,
              { color: isSpanish ? colors.red : colors.sea },
            ]}
          >
            {isSpanish ? "ES" : "EN"}
          </Text>
          <View style={styles.textWrap}>
            <Text style={[styles.word, { fontSize }]} numberOfLines={3}>
              {card.text}
            </Text>
          </View>
          {isSpanish && (
            <Pressable
              onPress={onInfo}
              hitSlop={10}
              style={styles.info}
              accessibilityLabel={`Explanation of ${card.text}`}
            >
              <Text style={styles.infoText}>?</Text>
            </Pressable>
          )}
        </Animated.View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  face: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: 10,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  back: {
    borderWidth: 2,
    borderColor: colors.cream,
    backgroundColor: colors.cream,
  },
  front: { backgroundColor: "#FFFDF8", borderWidth: 2 },
  matched: { backgroundColor: "#EAF6F0" },
  lang: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
    marginTop: 4,
    marginLeft: 6,
  },
  textWrap: { flex: 1, justifyContent: "center", paddingHorizontal: 4 },
  word: {
    textAlign: "center",
    fontSize: 15,
    fontWeight: "700",
    color: colors.ink,
  },
  info: {
    position: "absolute",
    right: 4,
    bottom: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.saffron,
    alignItems: "center",
    justifyContent: "center",
  },
  infoText: { fontWeight: "900", color: colors.ink, fontSize: 13 },
});
