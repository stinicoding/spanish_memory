// Loads the word list into MongoDB: npm run seed
import "dotenv/config";
import { readFile } from "node:fs/promises";
import mongoose from "mongoose";
import Word from "../src/models/Word.js";

const words = JSON.parse(await readFile(new URL("./words.json", import.meta.url), "utf8"));

await mongoose.connect(process.env.MONGODB_URI);
await Word.deleteMany({});
await Word.insertMany(words);
console.log(`${words.length} words saved`);
await mongoose.disconnect();
