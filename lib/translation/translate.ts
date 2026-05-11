const GOOGLE_TRANSLATE_URL = "https://translate.googleapis.com/translate_a/single";
const LIBRE_TRANSLATE_URL = process.env.LIBRE_TRANSLATE_URL || "";
const LIBRE_TRANSLATE_API_KEY = process.env.LIBRE_TRANSLATE_API_KEY || "";

export const SUPPORTED_LANGUAGES = [
  { code: "en", name: "English" },
  { code: "hi", name: "Hindi" },
  { code: "es", name: "Spanish" },
  { code: "fr", name: "French" },
] as const;

export type LanguageCode = typeof SUPPORTED_LANGUAGES[number]["code"];

async function translateWithGoogle(text: string, targetLang: LanguageCode, sourceLang: string = "en"): Promise<string> {
  try {
    const url = `${GOOGLE_TRANSLATE_URL}?client=gtx&sl=${sourceLang}&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;
    
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`Google translate failed: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (data && data[0]) {
      return data[0].map((item: any[]) => item[0]).join("");
    }
    
    return text;
  } catch (error) {
    console.error("[Google Translate] Error:", error);
    throw error;
  }
}

async function translateWithLibreTranslate(text: string, targetLang: LanguageCode, sourceLang: string = "en"): Promise<string> {
  if (!LIBRE_TRANSLATE_URL) {
    throw new Error("LibreTranslate URL not configured");
  }

  const isPublicApi = LIBRE_TRANSLATE_URL.includes("libretranslate.com");
  
  if (isPublicApi && !LIBRE_TRANSLATE_API_KEY) {
    throw new Error("LibreTranslate API key required");
  }

  const body: Record<string, string> = {
    q: text,
    source: sourceLang,
    target: targetLang,
    format: "text",
  };

  if (LIBRE_TRANSLATE_API_KEY) {
    body.api_key = LIBRE_TRANSLATE_API_KEY;
  }

  const response = await fetch(LIBRE_TRANSLATE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || `LibreTranslate failed: ${response.status}`);
  }

  const data = await response.json();
  return data.translatedText || text;
}

export async function translateText(text: string, targetLang: LanguageCode, sourceLang: string = "en"): Promise<string> {
  if (!text || !targetLang) {
    throw new Error("Text and target language are required");
  }

  if (targetLang === "en") {
    return text;
  }

  if (LIBRE_TRANSLATE_URL) {
    try {
      return await translateWithLibreTranslate(text, targetLang, sourceLang);
    } catch (error) {
      console.warn("[Translation] LibreTranslate failed, falling back to Google:", error);
    }
  }

  return translateWithGoogle(text, targetLang, sourceLang);
}