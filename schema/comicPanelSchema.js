import { Type } from "@google/genai";

export const comicPanelSchema = {
  type: Type.ARRAY,
  description: "Array of comic panels for the story.",
  items: {
    type: Type.OBJECT,
    properties: {
      panel: {
        type: Type.NUMBER,
        description: "Panel number in reading order",
      },
      scene_description: {
        type: Type.STRING,
        description: "Detailed visual description for image generation",
      },
      textBlocks: {
        type: Type.ARRAY,
        description: "Speech / narration blocks",
        items: {
          type: Type.OBJECT,
          properties: {
            role: { type: Type.STRING },
            content: { type: Type.STRING },
            bubbleType: { type: Type.STRING }
          },
          required: ["role", "content", "bubbleType"]
        }
      }
    },
    required: ["panel", "scene_description", "textBlocks"]
  }
};
