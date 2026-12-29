import { GoogleGenAI } from "@google/genai";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY ?? process.env.API_KEY,
});

async function askGrounded() {
  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: "Jaka jest prognoza pogoda na dzisiaj dla Tarnobrzega?",
  });

  console.log(response.text);
}

askGrounded().catch(console.error);
