import { GoogleGenAI } from "@google/genai";
import "dotenv/config";
import expres from "express";
import multer from "multer";
import fs from "fs/promises";
import cors from "cors";

const app = expres();
const upload = multer();
const ai = new GoogleGenAI({});

const geminiModels = {
  text: "gemini-2.5-flash-lite",
  Image: "gemini-2.5-flash",
  audio: "gemini-2.5-flash",
  document: "gemini-2.5-flash-lite",
};

app.use(cors());

app.use(expres.json());

app.post("/generate-text", async (req, res) => {
  // const { body } = req;
  const { message } = req.body || {};

  if (!message || typeof message !== "string") {
    res
      .status(400)
      .json({ message: "Pesan tidak ada atau formatnya tidak sesuai" });
  }

  const response = await ai.models.generateContent({
    contents: message,
    model: geminiModels.text,
  });

  res.status(200).json({
    reply: response.text,
  });
});

// async function main() {
//   const response = await ai.models.generateContent({
//     model: "gemini-2.5-flash",
//     contents: "Hallo Dunia",
//   });
//   console.log(response.text);
// }

// await main();

const port = 3000;

app.listen(port, () => {
  console.log(`Server berjalan di http://localhost:${port}`);
});
