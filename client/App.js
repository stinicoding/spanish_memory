import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import LoginScreen from "./src/screens/LoginScreen";
import StartScreen from "./src/screens/StartScreen";
import GameScreen from "./src/screens/GameScreen";
import LeaderboardScreen from "./src/screens/LeaderboardScreen";
import { api } from "./src/api";
import { colors } from "./src/theme";

// Simple state-based navigation. With more screens, Expo Router would be worth it.
export default function App() {
  const [user, setUser] = useState(undefined); // undefined = still loading, null = not logged in
  const [screen, setScreen] = useState("start"); // start | game | leaderboard
  const [greeted, setGreeted] = useState(false); // greet once per app start or login

  useEffect(() => {
    api.currentUser().then(setUser);
  }, []);

  const logout = useCallback(async () => {
    await api.logout();
    setUser(null);
    setScreen("start");
    setGreeted(false);
  }, []);

  const finishGreeting = useCallback(() => setGreeted(true), []);
  const showMenu = () => setScreen("start");

  let content;
  if (user === undefined) content = <ActivityIndicator style={{ flex: 1 }} color={colors.sea} />;
  else if (!user) content = <LoginScreen onLoggedIn={setUser} />;
  else if (screen === "leaderboard") content = <LeaderboardScreen user={user} onBack={() => setScreen("game")} onShowMenu={showMenu} />;
  else if (screen === "game") content = <GameScreen user={user} onShowMenu={showMenu} onShowLeaderboard={() => setScreen("leaderboard")} onLogout={logout} />;
  else content = (
    <StartScreen
      user={user}
      greeted={greeted}
      onGreeted={finishGreeting}
      onStartGame={() => setScreen("game")}
      onShowLeaderboard={() => setScreen("leaderboard")}
      onLogout={logout}
    />
  );

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.app}>
        <StatusBar style="dark" />
        {content}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: colors.cream },
});
