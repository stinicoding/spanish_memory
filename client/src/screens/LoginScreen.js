import { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { MosaicBack } from "../components/Mosaic";
import { api } from "../api";
import { colors } from "../theme";

export default function LoginScreen({ onLoggedIn }) {
  const [mode, setMode] = useState("login"); // "login" or "register"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    setError("");
    setBusy(true);
    try {
      const user = mode === "login"
        ? await api.login(email.trim(), password)
        : await api.register(name.trim(), email.trim(), password);
      onLoggedIn(user);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={styles.logo}><MosaicBack seed={42} /></View>
      <Text style={styles.title}>Memoria{"\n"}Barcelona</Text>
      <Text style={styles.subtitle}>Match the Spanish – English word pairs</Text>

      <View style={styles.form}>
        {mode === "register" && (
          <TextInput style={styles.input} placeholder="Name on the leaderboard" value={name} onChangeText={setName} maxLength={30} />
        )}
        <TextInput style={styles.input} placeholder="Email" value={email} onChangeText={setEmail}
          autoCapitalize="none" keyboardType="email-address" autoComplete="email" />
        <TextInput style={styles.input} placeholder="Password" value={password} onChangeText={setPassword}
          secureTextEntry autoComplete={mode === "login" ? "current-password" : "new-password"} />
        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable style={styles.button} onPress={submit} disabled={busy}>
          {busy ? <ActivityIndicator color="#fff" /> :
            <Text style={styles.buttonText}>{mode === "login" ? "Log in" : "Create account"}</Text>}
        </Pressable>
        <Pressable onPress={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>
          <Text style={styles.switch}>
            {mode === "login" ? "No account yet? Sign up" : "Already have an account? Log in"}
          </Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: "center", padding: 24 },
  logo: { width: 70, height: 98, alignSelf: "center", borderRadius: 10, overflow: "hidden", marginBottom: 16 },
  title: { fontSize: 34, fontWeight: "900", color: colors.sea, textAlign: "center", lineHeight: 38 },
  subtitle: { textAlign: "center", color: colors.muted, marginTop: 6, marginBottom: 24 },
  form: { gap: 10 },
  input: { backgroundColor: "#fff", borderRadius: 10, borderWidth: 1, borderColor: "#E2D6C2", padding: 14, fontSize: 16 },
  error: { color: colors.red, fontWeight: "600" },
  button: { backgroundColor: colors.red, borderRadius: 10, padding: 15, alignItems: "center", marginTop: 4 },
  buttonText: { color: "#fff", fontWeight: "800", fontSize: 16 },
  switch: { textAlign: "center", color: colors.sea, fontWeight: "600", marginTop: 8 },
});
