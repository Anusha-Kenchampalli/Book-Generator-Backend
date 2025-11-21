// backend/server.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import storyRoutes from "./routes/generate-comic-story.js";
import imageRoutes from "./routes/generate-comic-image.js";

dotenv.config();

const app = express();
app.use(express.json({ limit: "2mb" }));
app.use(cors());

// Health check
app.get("/", (_req, res) => {
  res.json({ status: "ok", message: "Comic backend is running" });
});

// Routes
app.use("/generate-comic-story", storyRoutes);
app.use("/generate-comic-image", imageRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`✅ Server listening on port ${PORT}`);
  console.log(`➤ Story endpoint:  http://localhost:${PORT}/generate-comic-story`);
  console.log(`➤ Image endpoint:  http://localhost:${PORT}/generate-comic-image`);
});

export default app;
