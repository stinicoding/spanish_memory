import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { MosaicBand } from "./Mosaic";
import { colors } from "../theme";

const COUNTRIES = [
  { code: "ES", flag: "🇪🇸", name: "España" },
  { code: "MX", flag: "🇲🇽", name: "México" },
  { code: "AR", flag: "🇦🇷", name: "Argentina" },
  { code: "CO", flag: "🇨🇴", name: "Colombia" },
];

// Explanation in Spanish + what the word is called in other countries
export default function WordInfoModal({ word, onClose }) {
  return (
    <Modal visible={!!word} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={() => {}}>
          <MosaicBand seed={21} height={12} />
          {word && (
            <View style={styles.body}>
              <Text style={styles.title}>{word.es}</Text>
              <Text style={styles.label}>¿Qué significa?</Text>
              <Text style={styles.text}>{word.explicacion}</Text>

              <Text style={styles.label}>¿Cómo se dice en otros países?</Text>
              {COUNTRIES.map((c) => {
                const variant = word.variantes?.[c.code];
                if (!variant) return null;
                const differs = variant.toLowerCase() !== word.es.toLowerCase();
                return (
                  <View key={c.code} style={styles.row}>
                    <Text style={styles.country}>{c.flag}  {c.name}</Text>
                    <Text style={[styles.variant, differs && styles.differs]}>{variant}</Text>
                  </View>
                );
              })}
              <Text style={styles.hint}>Red: different from Spain</Text>

              <Pressable style={styles.button} onPress={onClose}>
                <Text style={styles.buttonText}>Entendido</Text>
              </Pressable>
            </View>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(30,42,58,0.55)", justifyContent: "center", padding: 24 },
  sheet: { backgroundColor: "#FFFDF8", borderRadius: 16, overflow: "hidden" },
  body: { padding: 20 },
  title: { fontSize: 28, fontWeight: "800", color: colors.red, marginBottom: 8 },
  label: { fontSize: 12, fontWeight: "800", color: colors.sea, textTransform: "uppercase", letterSpacing: 1, marginTop: 14, marginBottom: 6 },
  text: { fontSize: 16, lineHeight: 22, color: colors.ink },
  row: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: "#EFE6D6" },
  country: { fontSize: 15, color: colors.ink },
  variant: { fontSize: 15, fontWeight: "700", color: colors.ink },
  differs: { color: colors.red },
  hint: { fontSize: 12, color: colors.muted, marginTop: 8 },
  button: { marginTop: 18, backgroundColor: colors.sea, borderRadius: 10, paddingVertical: 12, alignItems: "center" },
  buttonText: { color: "#fff", fontWeight: "700", fontSize: 16 },
});
