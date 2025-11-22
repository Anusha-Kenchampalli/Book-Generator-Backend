// backend/routes/generate-comic-story.js
import express from "express";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { buildStoryPrompt } from "../utils/prompts.js";
import dotenv from "dotenv";

dotenv.config();

const router = express.Router();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-lite" });

router.post("/", async (req, res) => {
  try {
    const prompt = buildStoryPrompt(req.body || {});
    const result = await model.generateContent(prompt);
    let output = result.response.text();

    // Remove markdown fences if any
    output = output
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    // Try to find JSON (array or object)
    const jsonMatch = output.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
    if (!jsonMatch) {
      console.error("Could not find JSON in response:", output);
      return res.status(500).json({
        error: "No JSON found in Gemini response",
        raw: output,
      });
    }

    let jsonText = jsonMatch[0];

    // Clean common trailing comma issues
    jsonText = jsonText.replace(/,\s*}/g, "}").replace(/,\s*]/g, "]");

    let parsed;
    try {
      parsed = JSON.parse(jsonText);
    } catch (err) {
      console.error("JSON Parse Error:", err);
      console.error("JSON text was:", jsonText);
      return res.status(500).json({
        error: "Invalid JSON returned by Gemini",
        raw: jsonText,
      });
    }

    let panelsArray = Array.isArray(parsed) ? parsed : parsed.panels || [];

    // Normalize panels so frontend is always safe
    panelsArray = panelsArray
      .map((p, idx) => ({
        panel: Number(p.panel ?? idx + 1),
        scene_description: String(p.scene_description || "").trim(),
        textBlocks: Array.isArray(p.textBlocks)
          ? p.textBlocks
              .map((tb) => ({
                role: String(tb.role || "narrator"),
                content: String(tb.content || "").trim(),
                bubbleType: String(tb.bubbleType || "speech"),
              }))
              .filter((tb) => tb.content.length > 0)
          : [],
      }))
      .filter((p) => p.scene_description.length > 0);

    if (!panelsArray.length) {
      return res.status(500).json({
        error: "Gemini returned no valid panels",
        raw: jsonText,
      });
    }

    console.log("✅ Generated panels:", panelsArray.length);
    return res.json({ panels: panelsArray });
  } catch (err) {
    console.error("Story Error:", err);
    return res.status(500).json({
      error:
        err instanceof Error
          ? err.message
          : "Unknown error during story generation",
    });
  }
});

export default router;
