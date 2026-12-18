import mongoose from "mongoose";

const wordSchema = new mongoose.Schema({
  es: { type: String, required: true },          // word on the Spanish card
  en: { type: String, required: true },          // word on the English card
  categoria: String,
  explicacion: { type: String, required: true }, // explanation in Spanish (? button)
  // What the word is called in different countries, e.g. { ES: "coche", MX: "carro" }
  variantes: { type: Map, of: String },
});

export default mongoose.model("Word", wordSchema);
