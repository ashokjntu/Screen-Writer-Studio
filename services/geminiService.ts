import { GoogleGenAI } from "@google/genai";
import { Scene, ScreenplayLine } from "../types";

// Note: This assumes process.env.API_KEY is configured in the execution environment.
const ai = new GoogleGenAI({apiKey: process.env.API_KEY});

function formatContextForAI(scenes: Scene[], targetSceneId: string, targetLineId: string): string {
    let context = '';
    for (const scene of scenes) {
        for (const line of scene.lines) {
            if (scene.id === targetSceneId && line.id === targetLineId) {
                return context.trim();
            }
            context += `${line.type}: ${line.content}\n`;
        }
        context += '\n---\n\n'; // Scene break
    }
    return context.trim();
}


export async function invokeAI(
    scenes: Scene[],
    targetSceneId: string,
    targetLine: ScreenplayLine
): Promise<string> {

    const context = formatContextForAI(scenes, targetSceneId, targetLine.id);

    let actionPrompt = '';
    if (targetLine.content.trim() === '') {
        actionPrompt = `You are a helpful screenplay writing assistant. Based on the script so far, suggest a short, compelling line for the following element.

Element Type: ${targetLine.type}

Respond with only the text for the line, without the element type prefix.`;
    } else {
        actionPrompt = `You are a helpful screenplay writing assistant. Rewrite or enhance the following line to make it more compelling, while keeping its original intent and type (${targetLine.type}).

Original line: "${targetLine.content}"

Respond with only the rewritten text for the line.`;
    }

    const fullPrompt = `SCRIPT CONTEXT:\n---\n${context}\n---\n\nYOUR TASK:\n${actionPrompt}`;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: fullPrompt,
        });
        
        // Use the new .text accessor for the response
        const text = response.text.trim().replace(/\"/g, ''); // Clean up quotes
        
        if (!text) {
          throw new Error("Received an empty response from AI.");
        }
        
        return text;
    } catch (error) {
        console.error("Error calling Gemini API:", error);
        return `Error: Could not generate content.`;
    }
}