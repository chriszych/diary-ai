import 'dotenv/config';
import { GoogleGenAI } from '@google/genai';

const apiKey = process.env.GEMINI_API_KEY ?? process.env.API_KEY;
if (!apiKey) {
  throw new Error('Brak zmiennej środowiskowej GEMINI_API_KEY (lub API_KEY) w pliku .env');
}

const ai = new GoogleGenAI({ apiKey });
const prompt = 'write a poem about Christmas';

async function generatePoem() {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: prompt,
    });
    console.log(response.text);
  } catch (error) {
    console.error('Błąd podczas generowania wiersza:', error);
  }
}

generatePoem();