import { Router } from "express";
import mongoose from "mongoose";
import Word from "../models/Word.js";
import Game from "../models/Game.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

export const PAIRS_PER_GAME = 8;
// Nobody can honestly be faster than this (8 pairs = at least 16 taps)
const MIN_DURATION_MS = 8000;
const MAX_DURATION_MS = 60 * 60 * 1000;

// New game: the server picks random words and records the start time
router.post("/start", requireAuth, async (req, res) => {
  const words = await Word.aggregate([{ $sample: { size: PAIRS_PER_GAME } }]);
  if (words.length < PAIRS_PER_GAME) {
    return res.status(500).json({
      error: "Not enough words in the database. Did you run 'npm run seed'?",
    });
  }

  const game = await Game.create({
    user: req.userId,
    wordIds: words.map((w) => w._id),
    startedAt: new Date(),
  });

  //console.log("game:", game.wordIds.map((id) => id.toString()).join(", "));

  res.status(201).json({
    gameId: game._id,
    words: words.map((w) => ({
      id: w._id,
      es: w.es,
      en: w.en,
      explicacion: w.explicacion,
      variantes: w.variantes,
    })),
  });
});

// Game finished: the server computes the duration itself
router.post("/:id/finish", requireAuth, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ error: "Game not found" });
  }
  const game = await Game.findOne({ _id: req.params.id, user: req.userId });
  if (!game) return res.status(404).json({ error: "Game not found" });
  if (game.finishedAt)
    return res.status(409).json({ error: "Game is already finished" });

  const finishedAt = new Date();
  const durationMs = finishedAt - game.startedAt;
  if (durationMs < MIN_DURATION_MS || durationMs > MAX_DURATION_MS) {
    return res.status(400).json({ error: "Invalid game duration" });
  }

  game.finishedAt = finishedAt;
  game.durationMs = durationMs;
  game.moves = Number(req.body?.moves) || null;
  await game.save();

  // Include the player's best time
  const best = await Game.findOne({
    user: req.userId,
    durationMs: { $ne: null },
  }).sort({ durationMs: 1 });
  res.json({
    durationMs,
    moves: game.moves,
    bestMs: best.durationMs,
    isNewBest: best._id.equals(game._id),
  });
});

export default router;
