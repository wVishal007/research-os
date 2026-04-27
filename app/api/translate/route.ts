import { NextRequest, NextResponse } from "next/server";
import { translateText, SUPPORTED_LANGUAGES, type LanguageCode } from "@/lib/translation/translate";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text, targetLang, sourceLang } = body;

    if (!text || !targetLang) {
      return NextResponse.json(
        { success: false, error: "Text and target language are required" },
        { status: 400 }
      );
    }

    const validLanguages = SUPPORTED_LANGUAGES.map((l) => l.code);
    if (!validLanguages.includes(targetLang)) {
      return NextResponse.json(
        { success: false, error: "Invalid target language" },
        { status: 400 }
      );
    }

    if (targetLang === "en") {
      return NextResponse.json({
        success: true,
        translatedText: text,
        detectedLang: "en",
      });
    }

    const translatedText = await translateText(text, targetLang as LanguageCode, sourceLang || "en");

    return NextResponse.json({
      success: true,
      translatedText,
    });
  } catch (error) {
    console.error("[Translate API] Error:", error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Translation failed" },
      { status: 500 }
    );
  }
}