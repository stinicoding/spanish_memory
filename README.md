# Memoria Barcelona – Spanish-English Memory

Expo app (React Native, SDK 58) + Express backend + MongoDB.

```
spanisch-memory/
  client/   Expo app: login, game board, leaderboard
    App.js                     simple state-based navigation
    src/api.js                 all server calls, token in AsyncStorage
    src/game/logic.js          game logic without React (shuffle, check pair, format time)
    src/sounds.js              sounds with expo-audio
    src/components/Mosaic.js   trencadís pattern and panot flower as SVG
    src/components/MemoryCard.js   card with flip animation and ? button
    src/components/WordInfoModal.js explanation in Spanish + country variants
    src/screens/               login, start (greeting + menu), game, leaderboard
    assets/sounds/             flip, match, miss, win (self-made, free to use)
  server/   Express API
    src/models/                User, Word, Game
    src/routes/                auth, games, leaderboard
    src/middleware/auth.js     JWT verification
    seed/words.json            536 words with explanation and variants (ES, MX, AR, CO)
    test/api.test.js           API tests (node --test)
```

## Getting started

**1. MongoDB**: start it locally or create a free database on MongoDB Atlas.

**2. Server**
```bash
cd server
npm install
cp .env.example .env        # fill in MONGODB_URI and JWT_SECRET
npm run seed                # load the words into the database
npm run dev                 # runs on port 4000
npm test                    # optional: 4 API tests (needs a running MongoDB)
```

**3. App**
```bash
cd client
npm install
cp .env.example .env        # EXPO_PUBLIC_API_URL = your computer's IP on the Wi-Fi, e.g. http://192.168.0.23:4000
npx expo start              # scan the QR code with the "Expo Go" app
```
Your phone and computer must be on the same Wi-Fi network. Find your IP on macOS with
`ipconfig getifaddr en0`, on Windows with `ipconfig`. It also runs in the browser: `npm run web`
(then `http://localhost:4000` is enough).

## API

| Method | Route | Login required | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | no | Create an account, returns a token |
| POST | `/api/auth/login` | no | Log in, returns a token |
| POST | `/api/games/start` | yes | 8 random words, the server records the start time |
| POST | `/api/games/:id/finish` | yes | The server computes the duration, returns the best time |
| GET | `/api/leaderboard` | no | Top 50, best time per player |

## Why does the server measure the time?

If the app sent its own time, anyone could take first place with a single request
`{ "time": 1 }`. That's why the server sets the start and end times itself, each game can
only be finished once, and times under 8 seconds are rejected.
The clock in the app is for display only.

## Rules

- 16 cards: 8 Spanish (red, "ES") and 8 English (blue, "EN").
- A pair is a Spanish word and its English translation.
- The yellow **?** on Spanish cards shows the explanation in Spanish and what the word is called in
  Spain, Mexico, Argentina and Colombia. Words that differ from Spain are marked in red.
- The clock keeps running while the explanation is open. The two face-up cards stay open until you close it.

## Ideas for later

- Expo Router once more screens are added
- Difficulty levels (8, 12, 18 pairs) with separate leaderboards
- Choose categories (food, clothing, slang …)
- Read words aloud with `expo-speech`, maybe with a Mexican or Spanish accent
