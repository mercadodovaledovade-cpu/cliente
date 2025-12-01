import { GoogleGenAI, Type } from "@google/genai";
import { Customer, CustomerStatus, AiAnalysisResult } from "../types";

// Initialize the Gemini API client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Generates a realistic fake Brazilian customer profile.
 */
export const generateMockCustomerData = async (): Promise<Omit<Customer, 'id' | 'createdAt'>> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: "Gere um perfil de cliente fictício brasileiro realista para um sistema de CRM. Inclua nome, email, telefone (formato brasileiro), empresa, endereço, status e notas curtas sobre o histórico.",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            email: { type: Type.STRING },
            phone: { type: Type.STRING },
            company: { type: Type.STRING },
            address: { type: Type.STRING },
            status: { type: Type.STRING, enum: [CustomerStatus.ACTIVE, CustomerStatus.INACTIVE, CustomerStatus.PROSPECT] },
            notes: { type: Type.STRING },
          },
          required: ["name", "email", "phone", "company", "address", "status", "notes"],
        },
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as Omit<Customer, 'id' | 'createdAt'>;
  } catch (error) {
    console.error("Error generating mock customer:", error);
    throw error;
  }
};

/**
 * Analyzes customer notes to provide insights.
 */
export const analyzeCustomerProfile = async (customer: Customer): Promise<AiAnalysisResult> => {
  try {
    const prompt = `
      Analise o seguinte cliente e forneça um resumo executivo, sentimento geral baseado nas notas e itens de ação recomendados.
      Cliente: ${JSON.stringify(customer)}
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING, description: "Um resumo conciso do perfil do cliente." },
            sentiment: { type: Type.STRING, enum: ["Positivo", "Neutro", "Negativo"] },
            actionItems: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "Lista de 3 ações recomendadas para este cliente."
            },
          },
          required: ["summary", "sentiment", "actionItems"],
        },
      },
    });

    const text = response.text;
    if (!text) throw new Error("No analysis generated");

    return JSON.parse(text) as AiAnalysisResult;
  } catch (error) {
    console.error("Error analyzing customer:", error);
    // Return a fallback if AI fails to prevent UI crash
    return {
      summary: "Não foi possível analisar este cliente no momento.",
      sentiment: "Neutro",
      actionItems: ["Verificar dados manualmente"],
    };
  }
};