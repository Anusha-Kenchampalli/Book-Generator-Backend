// backend/routes/generate-comic-image.js
import express from "express";
import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { buildImagePrompt } from "../utils/prompts.js";

dotenv.config();

const router = express.Router();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

router.post("/", async (req, res) => {
  try {
    const prompt = buildImagePrompt(req.body || {});

    // Use Gemini 2.5 Flash Image (Nano Banana) for image generation
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash-image",
    });

    const result = await model.generateContent(prompt);

    console.log("Gemini Imagen Result meta:", {
      candidates: result.response?.candidates?.length,
    });

    const candidate = result.response?.candidates?.[0];
    const imagePart = candidate?.content?.parts?.find(
      (part) => part.inlineData
    );

    if (!imagePart?.inlineData?.data) {
      return res.status(500).json({
        error: "Gemini returned no image data",
      });
    }

    return res.json({
      imageUrl: `data:image/png;base64,${imagePart.inlineData.data}`,
    });
  } catch (err) {
    console.error("Image Error:", err);
    return res.status(500).json({
      error:
        err instanceof Error
          ? err.message
          : "Unknown error during image generation",
    });
  }
});

export default router;
