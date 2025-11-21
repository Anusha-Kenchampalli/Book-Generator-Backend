// backend/routes/generate-comic-image.js
import express from "express";
import dotenv from "dotenv";
import OpenAI from "openai";
import { buildImagePrompt } from "../utils/prompts.js";

dotenv.config();

const router = express.Router();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

router.post("/", async (req, res) => {
  try {
    const prompt = buildImagePrompt(req.body || {});

    const result = await openai.images.generate({
      model: "gpt-image-1",
      prompt,
      size: "1024x1024",
    });

    console.log("OpenAI Image Result meta:", {
      created: result.created,
      count: result.data?.length,
    });

    const img = result.data?.[0];
    if (!img?.b64_json) {
      return res.status(500).json({
        error: "OpenAI returned no image data",
      });
    }

    return res.json({
      imageUrl: `data:image/png;base64,${img.b64_json}`,
    });
  } catch (err) {
    console.error("Image Error:", err);
    return res.status(500).json({
      error: err instanceof Error ? err.message : "Unknown error during image generation",
    });
  }
});

export default router;

