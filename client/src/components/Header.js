import { Pressable, StyleSheet, Text, View } from "react-native";
import { MosaicBand } from "./Mosaic";
import { colors } from "../theme";

export default function Header({ title, subtitle, right, actions }) {
  return (
    <View>
      <MosaicBand seed={3} height={14} />
      <View style={styles.row}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
        {right}
      </View>
      {/* Optional second row, for more buttons than fit next to the title */}
      {actions ? <View style={styles.actions}>{actions}</View> : null}
    </View>
  );
}

export function HeaderButton({ label, onPress }) {
  return (
    <Pressable onPress={onPress} style={styles.button} hitSlop={8}>
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 10, gap: 8 },
  actions: { flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 16, paddingBottom: 10, gap: 8 },
  title: { fontSize: 24, fontWeight: "900", color: colors.sea, letterSpacing: 0.5 },
  subtitle: { fontSize: 13, color: colors.muted },
  button: { borderWidth: 2, borderColor: colors.sea, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  buttonText: { color: colors.sea, fontWeight: "700" },
});
