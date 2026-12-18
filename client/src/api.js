import AsyncStorage from "@react-native-async-storage/async-storage";

// Address of the Express server. On a phone this must be your computer's IP on the Wi-Fi network,
// e.g. EXPO_PUBLIC_API_URL=http://192.168.0.23:4000 in the file client/.env
const API_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:4000";

const TOKEN_KEY = "memory-token";
const USER_KEY = "memory-user";

async function request(path, { method = "GET", body, auth = false } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth) headers.Authorization = `Bearer ${await AsyncStorage.getItem(TOKEN_KEY)}`;

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  } catch {
    throw new Error(`Server not reachable (${API_URL})`);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.error || "Something went wrong");
    error.status = res.status;
    throw error;
  }
  return data;
}

async function saveSession({ token, user }) {
  await AsyncStorage.multiSet([[TOKEN_KEY, token], [USER_KEY, JSON.stringify(user)]]);
  return user;
}

export const api = {
  register: (name, email, password) =>
    request("/api/auth/register", { method: "POST", body: { name, email, password } }).then(saveSession),
  login: (email, password) =>
    request("/api/auth/login", { method: "POST", body: { email, password } }).then(saveSession),
  logout: () => AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]),
  currentUser: async () => JSON.parse((await AsyncStorage.getItem(USER_KEY)) || "null"),

  startGame: () => request("/api/games/start", { method: "POST", auth: true }),
  finishGame: (gameId, moves) =>
    request(`/api/games/${gameId}/finish`, { method: "POST", auth: true, body: { moves } }),
  leaderboard: () => request("/api/leaderboard"),
};
