import "dotenv/config";
import mongoose from "mongoose";
import app from "./app.js";

const PORT = process.env.PORT || 4000;

await mongoose.connect(process.env.MONGODB_URI);
console.log("MongoDB connected");

// 0.0.0.0 so a phone on the same Wi-Fi can reach the server
app.listen(PORT, "0.0.0.0", () => console.log(`Server running on port ${PORT}`));
