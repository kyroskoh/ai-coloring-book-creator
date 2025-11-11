import { GoogleGenAI, Type } from "@google/genai";

export const generateColoringPage = async (prompt: string): Promise<string> => {
    if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable not set");
    }
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    try {
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: prompt,
            config: {
              numberOfImages: 1,
              outputMimeType: 'image/png',
              aspectRatio: '4:3',
            },
        });

        if (response.generatedImages && response.generatedImages.length > 0) {
            const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
            return `data:image/png;base64,${base64ImageBytes}`;
        } else {
            throw new Error("No images were generated.");
        }
    } catch (error) {
        console.error("Error generating image:", error);
        throw new Error("Failed to generate coloring page. Please try again.");
    }
};

export const generateFunFacts = async (theme: string, count: number): Promise<string[]> => {
    if (!process.env.API_KEY) {
        throw new Error("API_KEY environment variable not set");
    }
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const prompt = `Generate a JSON object containing a 'facts' key. The value should be an array of exactly ${count} unique, very short, one-sentence fun facts or simple vocabulary words with definitions for a young child about the theme '${theme}'. The facts should be easy to understand and directly related to potential coloring page images.`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        facts: {
                            type: Type.ARRAY,
                            description: `An array of ${count} fun facts.`,
                            items: {
                                type: Type.STRING,
                                description: "A short, fun fact for a child."
                            }
                        }
                    },
                    required: ['facts']
                }
            }
        });

        const jsonText = response.text.trim();
        const result = JSON.parse(jsonText);

        if (result.facts && Array.isArray(result.facts)) {
            return result.facts.slice(0, count);
        } else {
            throw new Error("Failed to parse fun facts from the API response.");
        }

    } catch (error) {
        console.error("Error generating fun facts:", error);
        throw new Error("Failed to generate fun facts. Please try again.");
    }
};
