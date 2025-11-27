import { GoogleGenAI, Type } from "@google/genai";
import { ObstacleType, ArenaConfig } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateCourseLayout = async (userPrompt: string): Promise<ArenaConfig> => {
  const model = "gemini-2.5-flash";
  
  const systemInstruction = `
    Você é um especialista em design de pistas de corrida de drones (FPV) e treinamento.
    Sua tarefa é gerar um layout de obstáculos JSON para uma arena de 8x8 metros (coordenadas de -4 a +4 em X e Z).
    A altura da arena é de 4 metros (coordenadas de 0 a 4 em Y).
    
    Regras de Posicionamento:
    1. Mantenha os obstáculos dentro dos limites: X [-3.5, 3.5], Z [-3.5, 3.5], Y [0, 3.5].
    2. Evite sobreposição de obstáculos.
    3. Crie um fluxo lógico se o usuário pedir uma "pista" ou "circuito".
    4. Varie a altura (Y) para tornar o voo 3D interessante.
    
    Tipos de obstáculos disponíveis:
    - HOOP: Uma argola flutuante.
    - GATE: Um portal quadrado no chão ou flutuando.
    - PILLAR: Uma coluna vertical (bom para slalom).
    - LANDING_PAD: Uma base no chão (Y=0.1) ou elevada.
    - TUNNEL: Um obstáculo longo.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: `Gere um layout para o seguinte pedido: "${userPrompt}"`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            obstacles: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  type: { 
                    type: Type.STRING, 
                    enum: [
                      ObstacleType.HOOP, 
                      ObstacleType.GATE, 
                      ObstacleType.PILLAR, 
                      ObstacleType.LANDING_PAD,
                      ObstacleType.TUNNEL
                    ] 
                  },
                  position: {
                    type: Type.ARRAY,
                    items: { type: Type.NUMBER },
                    minItems: 3,
                    maxItems: 3,
                    description: "Coordenadas X, Y, Z (metros)"
                  },
                  rotation: {
                    type: Type.ARRAY,
                    items: { type: Type.NUMBER },
                    minItems: 3,
                    maxItems: 3,
                    description: "Rotação Euler X, Y, Z (radianos)"
                  },
                  description: { type: Type.STRING }
                },
                required: ["id", "type", "position", "rotation"]
              }
            }
          },
          required: ["obstacles"]
        }
      }
    });

    if (response.text) {
      const data = JSON.parse(response.text) as ArenaConfig;
      return data;
    }
    
    throw new Error("No data returned from Gemini");
  } catch (error) {
    console.error("Error generating layout:", error);
    // Fallback layout in case of error
    return {
      obstacles: [
        { id: '1', type: ObstacleType.LANDING_PAD, position: [0, 0.1, 0], rotation: [0, 0, 0], description: "Fallback Pad" }
      ]
    };
  }
};
