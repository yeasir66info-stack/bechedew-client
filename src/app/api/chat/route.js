import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";
import { WEBSITE_CONTEXT } from "@/lib/ai/website-context";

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

    const body = await request.json();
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

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is missing" },
        { status: 500 }
      );
    }

    const ai = new GoogleGenAI({ apiKey });
    const conversation = messages
      .map((m) => `${m.role === "assistant" ? "Assistant" : "Visitor"}: ${m.content}`)
      .join("\n\n");

    const result = await ai.interactions.create({
      model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
      system_instruction: `
        You are the official assistant of Bechedaw.com.
        Answer strictly from the website context below.
        If unsure, say you do not know and refer to support@bechedaw.com.
        Reply in Bangla when the user writes in Bangla.

        WEBSITE CONTEXT:
        ${WEBSITE_CONTEXT}
      `,
      input: conversation,
      store: false,
      generation_config: {
        max_output_tokens: 700,
        thinking_level: "low",
      },
    });

    return NextResponse.json({
      reply: result.output_text || "দুঃখিত, এই মুহূর্তে উত্তর তৈরি করা যাচ্ছে না।",
    });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: "দুঃখিত, এখন উত্তর তৈরি করা যাচ্ছে না।" },
      { status: 500 }
    );
  }
}