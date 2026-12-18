import { Router } from "express";
import Game from "../models/Game.js";

const router = Router();

// Top 50: each player's best time, sorted fastest to slowest
router.get("/", async (req, res) => {
  const rows = await Game.aggregate([
    { $match: { durationMs: { $ne: null } } },
    { $sort: { durationMs: 1, finishedAt: 1 } },
    { $group: { _id: "$user", bestMs: { $first: "$durationMs" }, moves: { $first: "$moves" }, games: { $sum: 1 } } },
    { $sort: { bestMs: 1 } },
    { $limit: 50 },
    { $lookup: { from: "users", localField: "_id", foreignField: "_id", as: "user" } },
    { $unwind: "$user" },
    { $project: { _id: 0, userId: "$_id", name: "$user.name", bestMs: 1, moves: 1, games: 1 } },
  ]);

  res.json(rows.map((row, i) => ({ rank: i + 1, ...row })));
});

export default router;
