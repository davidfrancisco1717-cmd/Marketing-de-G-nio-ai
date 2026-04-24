import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function generateMarketingContent(prompt: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction: "Você é um especialista em marketing digital, copywriting e criação de conteúdo para redes sociais. Escreva sempre em português brasileiro, de forma profissional, criativa e orientada a resultados. Use formatação clara com emojis estratégicos. Seja específico, prático e persuasivo."
      }
    });

    return response.text || "Erro ao gerar conteúdo.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Falha na comunicação com a inteligência artificial.");
  }
}
