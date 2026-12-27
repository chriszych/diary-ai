//import 'dotenv/config';
import { GoogleGenAI } from '@google/genai';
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
    model: 'gemini-3.5-flash-lite',
    contents: 'Jaka jest prognoza pogoda na dzisiaj dla Tarnobrzega?',
    config: {
     // tools: [{ googleSearch: {} }],
    },
  });

  console.log(response.text);

  // Metadane zapytań i źródeł (jeśli model użył wyszukiwania)
 // const candidate = response.candidates?.[0];
 // console.log('Queries:', candidate?.groundingMetadata?.webSearchQueries);
 // console.log('Chunks:', candidate?.groundingMetadata?.groundingChunks);
}

askGrounded().catch(console.error);