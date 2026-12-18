// Needs a running MongoDB (MONGODB_URI_TEST or local). Run: npm test
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import mongoose from "mongoose";
import request from "supertest";
import app from "../src/app.js";
import Word from "../src/models/Word.js";
import Game from "../src/models/Game.js";

process.env.JWT_SECRET = "test-secret";

before(async () => {
  await mongoose.connect(process.env.MONGODB_URI_TEST || "mongodb://127.0.0.1:27017/spanisch-memory-test");
  await mongoose.connection.dropDatabase();
  const words = JSON.parse(await readFile(new URL("../seed/words.json", import.meta.url), "utf8"));
  await Word.insertMany(words);
});

after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

async function register(name) {
  const res = await request(app).post("/api/auth/register")
    .send({ name, email: `${name}@test.de`, password: "geheim123" });
  assert.equal(res.status, 201);
  return res.body.token;
}

// Plays a game and pretends it took "seconds" seconds
async function playGame(token, seconds) {
  const start = await request(app).post("/api/games/start").set("Authorization", `Bearer ${token}`);
  assert.equal(start.status, 201);
  await Game.updateOne({ _id: start.body.gameId }, { startedAt: new Date(Date.now() - seconds * 1000) });
  return request(app).post(`/api/games/${start.body.gameId}/finish`)
    .set("Authorization", `Bearer ${token}`).send({ moves: 12 });
}

test("Login with wrong password fails", async () => {
  await register("ana");
  const res = await request(app).post("/api/auth/login").send({ email: "ana@test.de", password: "wrong" });
  assert.equal(res.status, 401);
  const ok = await request(app).post("/api/auth/login").send({ email: "ANA@test.de", password: "geheim123" });
  assert.equal(ok.status, 200);
  assert.ok(ok.body.token);
});

test("Starting a game requires login and returns 8 words with info", async () => {
  assert.equal((await request(app).post("/api/games/start")).status, 401);
  const token = await register("luis");
  const res = await request(app).post("/api/games/start").set("Authorization", `Bearer ${token}`);
  assert.equal(res.body.words.length, 8);
  const w = res.body.words[0];
  assert.ok(w.es && w.en && w.explicacion && w.variantes.MX);
});

test("Too-fast times and finishing twice are rejected", async () => {
  const token = await register("pepe");
  const start = await request(app).post("/api/games/start").set("Authorization", `Bearer ${token}`);
  const tooFast = await request(app).post(`/api/games/${start.body.gameId}/finish`).set("Authorization", `Bearer ${token}`);
  assert.equal(tooFast.status, 400);

  await Game.updateOne({ _id: start.body.gameId }, { startedAt: new Date(Date.now() - 40000) });
  const finish = () => request(app).post(`/api/games/${start.body.gameId}/finish`).set("Authorization", `Bearer ${token}`);
  const ok = await finish();
  assert.equal(ok.status, 200);
  assert.ok(ok.body.durationMs >= 40000);
  assert.equal((await finish()).status, 409);
});

test("Leaderboard shows best time per player, sorted, max 50", async () => {
  const fast = await register("rapida");
  await playGame(fast, 30);
  await playGame(fast, 20);
  const slow = await register("lenta");
  await playGame(slow, 90);
  for (let i = 0; i < 52; i++) await playGame(await register(`extra${i}`), 100 + i);

  const res = await request(app).get("/api/leaderboard");
  assert.equal(res.body.length, 50);
  assert.equal(res.body[0].name, "rapida");
  assert.ok(res.body[0].bestMs < 21000);
  assert.equal(res.body[0].games, 2);
  assert.equal(res.body.filter((r) => r.name === "rapida").length, 1);
  assert.ok(res.body.every((r, i) => i === 0 || res.body[i - 1].bestMs <= r.bestMs));
});
