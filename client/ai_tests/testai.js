import { GoogleGenAI } from '@google/genai';
//import path from "node:path";
//import { fileURLToPath } from "node:url";
//import dotenv from "dotenv";
import { env } from '../utils/env.js';

// const __dirname = path.dirname(fileURLToPath(import.meta.url));
// dotenv.config({ path: path.resolve(__dirname, "../.env") });

//const apiKey = process.env.GEMINI_API_KEY ?? process.env.API_KEY;
// const apiKey = env.GEMINI_API_KEY ?? env.API_KEY;
// if (!apiKey) {
//   throw new Error('No GEMINI_API_KEY (or API_KEY) const in .env file');
// }

//const ai = new GoogleGenAI({ apiKey });
const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY }); 
const prompt = 'odpowiedz jak couch wpis z pamietnika -> Piątek, 25 grudnia 2026 · godz. 17:00, Nastrój: spokojny, lekko zmęczony · *Pogoda:* chłodno, bez słońca. Dzisiaj w końcu zwolniłem. Pierwsza część dnia zeszła na długim śniadaniu i rozmowach bez patrzenia na zegarek — dawno nie miałem poczucia, że nic nie muszę natychmiast odhaczać. Po południu wyszedłem na krótki spacer, żeby trochę przewietrzyć głowę i rozruszać się po wczorajszym wieczorze. Co warto zapamiętać: Dobra kawa wypita w ciszy rano potrafi ustawić cały dzień lepiej niż jakiekolwiek planowanie. Krótka rozmowa z rodziną przypomniała mi, jak rzadko po prostu pytam „co u ciebie?” bez pośpiechu. Odłożyłem telefon na ponad dwie godziny i okazało się, że absolutnie nic ważnego mi nie umknęło.';

async function generatePoem() {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: prompt,
    });
    console.log(response.text);
  } catch (error) {
    console.error('Error while generating the reponse:', error);
  }
}

generatePoem();