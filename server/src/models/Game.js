import mongoose from "mongoose";

// A played game. Start and end times are set ONLY by the server,
// so nobody can fake their leaderboard time.
const gameSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  wordIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "Word" }],
  startedAt: { type: Date, required: true },
  finishedAt: Date,
  durationMs: Number,
  moves: Number,
});

// Fast leaderboard queries
gameSchema.index({ durationMs: 1 });

export default mongoose.model("Game", gameSchema);
