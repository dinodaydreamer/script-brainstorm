
import { GoogleGenAI, Type } from "@google/genai";
import { ScriptStructure } from "../types";
import { SYSTEM_INSTRUCTION } from "../constants";

export async function generateScript(
  apiKey: string,
  idea: string,
  style: string,
  customNotes: string
): Promise<ScriptStructure> {
  const ai = new GoogleGenAI({ apiKey });
  
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Hãy tạo kịch bản cho ý tưởng sau: "${idea}". 
               Phong cách phim: ${style}. 
               Ghi chú bổ sung/Kết thúc: ${customNotes}.`,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          genre: { type: Type.STRING },
          act1: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              content: { type: Type.STRING },
              keyPoints: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["title", "content", "keyPoints"]
          },
          act2: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              content: { type: Type.STRING },
              keyPoints: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["title", "content", "keyPoints"]
          },
          act3: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              content: { type: Type.STRING },
              keyPoints: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["title", "content", "keyPoints"]
          },
          characterNotes: { type: Type.STRING },
          theme: { type: Type.STRING }
        },
        required: ["title", "genre", "act1", "act2", "act3", "characterNotes", "theme"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response from AI");
  return JSON.parse(text);
}
