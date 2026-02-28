import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const geminiModel = "gemini-3-flash-preview";

export interface Correction {
  original: string;
  corrected: string;
  explanation: string;
  culturalNote?: string;
}

export interface VocabularyWord {
  word: string;
  translation: string;
  definition: string;
  example: string;
  pronunciation: string;
}

export interface Scenario {
  situation: string;
  prompt: string;
  sourceLanguage: string;
  targetLanguage: string;
}

export async function getGrammarCorrection(text: string, sourceLang: string = "Hindi", targetLang: string = "English"): Promise<Correction> {
  const response = await ai.models.generateContent({
    model: geminiModel,
    contents: `Analyze the following text which might be a mix of ${sourceLang} and ${targetLang} (like Hinglish). 
    Convert it into natural, professional ${targetLang}. 
    Provide the corrected version, an explanation of the changes, and a "culturalNote" if there's a specific cultural nuance or idiom involved.
    
    Text: "${text}"`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          original: { type: Type.STRING },
          corrected: { type: Type.STRING },
          explanation: { type: Type.STRING },
          culturalNote: { type: Type.STRING },
        },
        required: ["original", "corrected", "explanation"],
      },
    },
  });

  return JSON.parse(response.text || "{}");
}

export async function generateVocabulary(topic: string, sourceLang: string = "Hindi", targetLang: string = "English"): Promise<VocabularyWord[]> {
  const response = await ai.models.generateContent({
    model: geminiModel,
    contents: `Generate 5 useful ${targetLang} vocabulary words related to the topic: "${topic}". 
    Include their ${sourceLang} translation, definitions in ${targetLang}, an example sentence, and a simple phonetic pronunciation guide.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            word: { type: Type.STRING },
            translation: { type: Type.STRING },
            definition: { type: Type.STRING },
            example: { type: Type.STRING },
            pronunciation: { type: Type.STRING },
          },
          required: ["word", "translation", "definition", "example", "pronunciation"],
        },
      },
    },
  });

  return JSON.parse(response.text || "[]");
}

export async function generateScenario(sourceLang: string, targetLang: string): Promise<Scenario> {
  const response = await ai.models.generateContent({
    model: geminiModel,
    contents: `Generate a real-life scenario in ${sourceLang} and ask the user to respond or describe it in ${targetLang}. 
    The goal is to help them "think" in ${targetLang}. 
    Example: "You are at a busy Mumbai market and need to bargain for a shirt."`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          situation: { type: Type.STRING, description: "The scenario description in " + sourceLang },
          prompt: { type: Type.STRING, description: "The challenge for the user in " + targetLang },
          sourceLanguage: { type: Type.STRING },
          targetLanguage: { type: Type.STRING },
        },
        required: ["situation", "prompt", "sourceLanguage", "targetLanguage"],
      },
    },
  });

  return JSON.parse(response.text || "{}");
}

export async function getChatResponse(message: string, history: { role: string, parts: { text: string }[] }[], sourceLang: string = "Hindi", targetLang: string = "English") {
  const chat = ai.chats.create({
    model: geminiModel,
    config: {
      systemInstruction: `You are a friendly and encouraging language tutor named Lingo. 
      You specialize in helping users transition from ${sourceLang} to ${targetLang}. 
      If the user uses ${sourceLang} or a mix (like Hinglish), acknowledge it and gently show them how to say it in ${targetLang}. 
      Keep your responses concise, ask follow-up questions, and offer cultural context when relevant.`,
    },
    history: history,
  });

  const result = await chat.sendMessage({ message });
  return result.text;
}
