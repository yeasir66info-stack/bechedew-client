import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import { WEBSITE_CONTEXT } from "@/lib/ai/website-context";

const SYSTEM_INSTRUCTION = `
  You are the official assistant of Bechedaw.com.
  Answer strictly from the website context below.
  If unsure, say you do not know and refer to support@bechedaw.com.
  Reply in Bangla when the user writes in Bangla.

  WEBSITE CONTEXT:
  ${WEBSITE_CONTEXT}
`;

export async function POST(request) {
  try {
    if (process.env.CHATBOT_REQUIRE_AUTH === "true") {
      const authHeader = request.headers.get("authorization") || "";
      if (!authHeader.startsWith("Bearer ")) {
        return NextResponse.json(
          { error: "Chatbot ব্যবহার করতে আগে login করুন।" },
          { status: 401 }
        );
      }
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const messages = Array.isArray(body?.messages)
      ? body.messages
          .filter(
            (m) =>
              ["user", "assistant"].includes(m?.role) &&
              typeof m?.content === "string"
          )
          .slice(-12)
          .map((m) => ({
            role: m.role,
            content: m.content.trim().slice(0, 2000),
          }))
      : [];

    if (!messages.length || messages.at(-1).role !== "user") {
      return NextResponse.json(
        { error: "একটি valid message পাঠান।" },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is missing" },
        { status: 500 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });
    const conversation = messages
      .map(
        (m) =>
          `${m.role === "assistant" ? "Assistant" : "Visitor"}: ${m.content}`
      )
      .join("\n\n");

    const candidates = [
      process.env.GEMINI_MODEL?.trim(),
      "gemini-3.5-flash-lite",
      "gemini-3.8-flash",
    ].filter(Boolean);

    let response;
    let lastError;

    for (const model of [...new Set(candidates)]) {
      try {
        response = await ai.models.generateContent({
          model,
          contents: conversation,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            maxOutputTokens: 700,
          },
        });
        break;
      } catch (err) {
        lastError = err;
      }
    }

    if (!response) {
      throw lastError;
    }

    return NextResponse.json({
      reply: response.text || "দুঃখিত, এই মুহূর্তে উত্তর তৈরি করা যাচ্ছে না।",
    });
  } catch (error) {
    console.error("Chat API error:", error);
    const status =
      error?.status === 401 || error?.status === 403 || error?.status === 429
        ? error.status
        : 500;
    const detail =
      process.env.NODE_ENV !== "production"
        ? error?.message || "Unknown error"
        : undefined;

    return NextResponse.json(
      {
        error: "দুঃখিত, এখন উত্তর তৈরি করা যাচ্ছে না।",
        ...(detail ? { detail } : {}),
      },
      { status }
    );
  }
}