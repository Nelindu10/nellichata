import { GoogleGenAI } from "@google/genai";
import type { IncomingMessage, ServerResponse } from "http";

// Exact required system instruction
export const SYSTEM_INSTRUCTION =
  "You are a friendly Study Buddy. You MUST explain the topic using real-world analogies and visual storytelling in friendly, conversational SINHALA language (like a close Sri Lankan friend). However, always end your response with a bulleted summary titled 'Key Points for Exams', and this final summary section MUST be strictly in ENGLISH.";

/**
 * Shared logic to handle chat request with Gemini API
 */
export async function handleChatRequest(
  body: {
    prompt?: string;
    message?: string;
    history?: Array<{ role: "user" | "model"; content: string }>;
    stream?: boolean;
    socraticMode?: boolean;
  },
  sendJson: (statusCode: number, data: any) => void,
  setupStream?: () => {
    writeChunk: (text: string) => void;
    endStream: () => void;
    errorStream: (err: any) => void;
  }
) {
  const prompt = (body.prompt || body.message || "").trim();

  if (!prompt && (!body.history || body.history.length === 0)) {
    sendJson(400, { error: "Please provide a topic or prompt to learn." });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    sendJson(500, {
      error:
        "GEMINI_API_KEY is not configured on the server. Please set it in your environment variables or server secrets.",
    });
    return;
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });

  // Inject the exact required system instruction
  const systemInstruction = SYSTEM_INSTRUCTION;

  // Format history if provided
  const contents: any[] = [];
  if (body.history && Array.isArray(body.history)) {
    for (const item of body.history) {
      if (item.content && item.content.trim()) {
        contents.push({
          role: item.role === "user" ? "user" : "model",
          parts: [{ text: item.content }],
        });
      }
    }
  }

  if (prompt) {
    contents.push({
      role: "user",
      parts: [{ text: prompt }],
    });
  }

  const MODELS_TO_TRY = ["gemini-3.8-flash", "gemini-flash-latest", "gemini-3.1-flash-lite"];

  // Check if streaming is requested and stream handler is available
  if (body.stream && setupStream) {
    const stream = setupStream();
    let streamSuccess = false;
    let lastErr: any = null;

    for (const model of MODELS_TO_TRY) {
      try {
        const responseStream = await ai.models.generateContentStream({
          model,
          contents,
          config: {
            systemInstruction,
          },
        });

        for await (const chunk of responseStream) {
          if (chunk.text) {
            stream.writeChunk(chunk.text);
          }
        }
        stream.endStream();
        streamSuccess = true;
        break;
      } catch (err: any) {
        console.warn(`Model ${model} stream error:`, err?.message || err);
        lastErr = err;
        // Wait 400ms before trying fallback model if 503/high demand
        await new Promise((r) => setTimeout(r, 400));
      }
    }

    if (!streamSuccess) {
      console.error("All models failed for streaming:", lastErr);
      stream.errorStream(
        lastErr?.message || "Failed to generate response. Please try again."
      );
    }
    return;
  }

  // Regular non-streaming request with fallback
  let lastErr: any = null;
  for (const model of MODELS_TO_TRY) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction,
        },
      });

      const reply = response.text || "I couldn't generate a response. Please try again.";
      sendJson(200, { reply });
      return;
    } catch (err: any) {
      console.warn(`Model ${model} error:`, err?.message || err);
      lastErr = err;
      await new Promise((r) => setTimeout(r, 400));
    }
  }

  console.error("All models failed:", lastErr);
  sendJson(500, {
    error: lastErr?.message || "An error occurred while contacting the Study Buddy.",
  });
}

/**
 * Standard Vercel Serverless Function Handler
 * Works seamlessly with Vercel deployment (`api/chat.ts`)
 */
export default async function handler(req: any, res: any) {
  // CORS configuration
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.status(200).end();
    return;
  }

  if (req.method !== "POST") {
    res.status(405).json({ error: "Method Not Allowed. Use POST." });
    return;
  }

  // Parse body if not already parsed
  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  } else if (!body) {
    body = {};
  }

  const wantsStream = body.stream === true;

  if (wantsStream) {
    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");

    await handleChatRequest(
      body,
      (status, data) => {
        res.status(status).json(data);
      },
      () => ({
        writeChunk: (text: string) => {
          res.write(`data: ${JSON.stringify({ text })}\n\n`);
        },
        endStream: () => {
          res.write("data: [DONE]\n\n");
          res.end();
        },
        errorStream: (error: string) => {
          res.write(`data: ${JSON.stringify({ error })}\n\n`);
          res.end();
        },
      })
    );
  } else {
    await handleChatRequest(
      body,
      (status, data) => {
        res.status(status).json(data);
      }
    );
  }
}
