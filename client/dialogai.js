import 'dotenv/config';
import { GoogleGenAI } from '@google/genai';
import readline from "node:readline/promises";

const apiKey = process.env.GEMINI_API_KEY ?? process.env.API_KEY;
if (!apiKey) {
  throw new Error('Brak zmiennej środowiskowej GEMINI_API_KEY (lub API_KEY) w pliku .env');
}

export const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
export const MODEL = "gemini-3.5-flash-lite";
//gemini-3.5-flash-lite'


const chat = ai.chats.create({
  model: MODEL,
  history: [], // start fresh, or load an earlier conversation
});

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

while (true) {
  const message = await rl.question("You: ");
  if (message === "exit") break;
  const response = await chat.sendMessage({ message });
  console.log("Gemini:", response.text);
}
rl.close();