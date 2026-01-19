
import { GoogleGenAI } from "@google/genai";

export const generateGeopoliticalAnalysis = async (countryName: string, borders: string[]): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const prompt = `Agis comme un analyste de renseignement stratégique froid et lucide. 
  Analyse les enjeux géopolitiques de l'état suivant : ${countryName}. 
  Voisins frontaliers : ${borders.length > 0 ? borders.join(', ') : 'Aucun (insularité)'}.
  Identifie : 1. Vecteurs de puissance. 2. Zones de friction potentielles. 3. Alignement doctrinal global.
  Réponds en français. Sois extrêmement concis (maximum 50 mots). Style télégraphique et professionnel.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        temperature: 0.7,
        topP: 0.95,
      }
    });

    return response.text || "ANALYSE NON DISPONIBLE - ÉCHEC LIAISON UPLINK.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "ERREUR CRITIQUE : LE SYSTÈME D'ANALYSE IA EST HORS LIGNE.";
  }
};
