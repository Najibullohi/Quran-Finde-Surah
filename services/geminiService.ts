
import { GoogleGenAI, Type } from "@google/genai";
import type { QuranVerse } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const verseSchema = {
  type: Type.OBJECT,
  properties: {
    is_quran_verse: { 
      type: Type.BOOLEAN,
      description: "True if the user's text is confidently identified as a verse from the Quran, otherwise false."
    },
    surah_name: { 
      type: Type.STRING,
      description: "The name of the Surah in English (e.g., 'Al-Fatiha'). Null if not a Quran verse."
    },
    surah_number: { 
      type: Type.INTEGER,
      description: "The number of the Surah (e.g., 1). Null if not a Quran verse."
    },
    ayah_number: { 
      type: Type.INTEGER,
      description: "The number of the Ayah (verse). Null if not a Quran verse."
    },
    verse_text_arabic: {
      type: Type.STRING,
      description: "The full text of the identified verse in its original Arabic script. Null if not a Quran verse."
    },
    verse_text_translation: {
      type: Type.STRING,
      description: "An English translation of the verse. Null if not a Quran verse."
    },
    explanation: {
      type: Type.STRING,
      description: "A brief, simple explanation or context of the verse. If not a Quran verse, this field should explain why it couldn't be found or that the text is not from the Quran."
    },
  },
  required: ["is_quran_verse", "surah_name", "surah_number", "ayah_number", "verse_text_arabic", "verse_text_translation", "explanation"]
};

export const findVerse = async (text: string): Promise<QuranVerse> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Identify the Surah and Ayah for the following text: "${text}"`,
      config: {
        systemInstruction: "You are an expert Quranic scholar. Your task is to identify Quranic verses from user-provided text. Respond only in JSON format according to the provided schema. If the text is not from the Quran, set 'is_quran_verse' to false and provide a helpful explanation.",
        responseMimeType: "application/json",
        responseSchema: verseSchema,
      },
    });

    const jsonString = response.text.trim();
    const parsedResult = JSON.parse(jsonString);

    return parsedResult as QuranVerse;

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to identify the verse. Please try again.");
  }
};
