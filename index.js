import { GoogleGenAI } from "@google/genai";
import "dotenv/config";
import express from "express";
import multer from "multer";
import fs from "fs/promises";
import cors from "cors";

const app = express();
const upload = multer();
const ai = new GoogleGenAI({});

const geminiModels = {
  text: "gemini-2.5-flash-lite",
  Image: "gemini-2.5-flash",
  audio: "gemini-2.5-flash",
  document: "gemini-2.5-flash-lite",
};

app.use(cors());

app.use(express.json());
app.use(express.static("static"));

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

app.post("/chat", async (req, res) => {
  const { conversation } = req.body;

  if (!conversation || !Array.isArray(conversation)) {
    res.status(400).json({
      success: false,
      data: null,
      message: "Percakapan tidak valid",
    });
  }

  let dataIsInvalid = false;
  conversation.forEach((item) => {
    if (!item) {
      dataIsInvalid = true;
    } else if (typeof item !== "object") {
      dataIsInvalid = true;
    } else if (!item.role || !item.message) {
      dataIsInvalid = true;
    }
  });

  if (dataIsInvalid) {
    return res.status(400).json({
      success: false,
      data: null,
      message: "Ada data yang invalid di dalam percakapan",
    });
  }

  const contents = conversation.map((item) => {
    return {
      role: item.role,
      parts: [
        {
          text: item.message,
        },
      ],
    };
  });
  try {
    const aiResponse = await ai.models.generateContent({
      model: geminiModels.text,
      contents,
    });
    return res.status(200).json({
      success: true,
      data: aiResponse.text,
      message: null,
    });
  } catch (e) {
    return res.status(e.code || 500).json({
      success: false,
      data: null,
      message: e.message,
    });
  }
});

// async function main() {
//   const response = await ai.models.generateContent({
//     model: "gemini-2.5-flash",
//     contents: "Hallo Dunia",
//   });
//   console.log(response.text);
// }

// await main();

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});
