import { GoogleGenAI, Type } from "@google/genai";
import { AIResponse } from "../types";

// Initialize Gemini Client
// Note: In a real production app, you might proxy this through a backend to protect the key,
// but for this client-side demo we use the env var directly as requested.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
Вы - умный помощник для ведения заметок. Ваша задача - анализировать входящие мысли пользователя (текст или транскрипцию голоса).
Входящий язык: Русский.
1. Создайте краткий, емкий заголовок (до 5-6 слов).
2. Исправьте грамматику и улучшите читаемость текста (cleanedContent), но сохраните смысл.
3. Создайте массив из 3-5 релевантных тегов (на русском).
4. Определите настроение (sentiment): 'positive', 'neutral' или 'negative'.
`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "Краткий заголовок заметки" },
    cleanedContent: { type: Type.STRING, description: "Отредактированный текст заметки" },
    tags: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Список тегов"
    },
    sentiment: { type: Type.STRING, enum: ["positive", "neutral", "negative"] }
  },
  required: ["title", "cleanedContent", "tags", "sentiment"]
};

export const analyzeText = async (text: string): Promise<AIResponse> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: text,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
      },
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("No response from AI");
    
    return JSON.parse(jsonText) as AIResponse;
  } catch (error) {
    console.error("Error analyzing text:", error);
    throw error;
  }
};

export const analyzeAudio = async (audioBase64: string, mimeType: string): Promise<AIResponse> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: audioBase64
            }
          },
          {
            text: "Пожалуйста, транскрибируй это аудио и проанализируй его согласно инструкциям."
          }
        ]
      },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
      },
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("No response from AI");

    return JSON.parse(jsonText) as AIResponse;
  } catch (error) {
    console.error("Error analyzing audio:", error);
    throw error;
  }
};