import { GoogleGenAI } from "@google/genai";
import readline from "node:readline/promises";
import { env } from '../utils/env.js';

// import path from "node:path";
// import { fileURLToPath } from "node:url";
// import dotenv from "dotenv";

// const __dirname = path.dirname(fileURLToPath(import.meta.url));
// dotenv.config({ path: path.resolve(__dirname, "../.env") });

// const apiKey = process.env.GEMINI_API_KEY ?? process.env.API_KEY;
// if (!apiKey) {
//   throw new Error(
//     "No GEMINI_API_KEY (or API_KEY) in .env file"
//   );
// }

//export const ai = new GoogleGenAI({ apiKey: apiKey });
export const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
export const MODEL = "gemini-3.5-flash-lite";

const chat = ai.chats.create({
  model: MODEL,
  history: [],
});

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

while (true) {
  const message = await rl.question("You: ");
  if (message === "exit") break;
  const response = await chat.sendMessage({ message });
  console.log("Gemini:", response.text);
}
rl.close();
