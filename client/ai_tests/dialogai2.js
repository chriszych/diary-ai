import { GoogleGenAI } from "@google/genai";
import readline from "node:readline/promises";

import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const apiKey = process.env.GEMINI_API_KEY ?? process.env.API_KEY;
if (!apiKey) {
  throw new Error(
    "Brak zmiennej środowiskowej GEMINI_API_KEY (lub API_KEY) w pliku .env"
  );
}

export const ai = new GoogleGenAI({ apiKey });
export const MODEL = "gemini-3.5-flash-lite";

const chat = ai.chats.create({
  model: MODEL,
  history: [],
});

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

try {
  while (true) {
    const message = (await rl.question("\nYou: ")).trim();
    if (!message) continue;
    if (message.toLowerCase() === "exit") break;

    try {
      const stream = await chat.sendMessageStream({ message });
      process.stdout.write("\nAI: ");

      for await (const chunk of stream) {
        process.stdout.write(chunk.text ?? "");
      }
      process.stdout.write("\n");
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error("\nBłąd API:", msg);
    }
  }
} finally {
  rl.close();
}
