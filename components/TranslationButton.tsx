"use client";

import { useState } from "react";
import { Globe, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SUPPORTED_LANGUAGES, type LanguageCode } from "@/lib/translation/translate";

interface TranslationButtonProps {
  textToTranslate: string;
  onTranslationComplete: (translatedText: string) => void;
  buttonLabel?: string;
}

export function TranslationButton({
  textToTranslate,
  onTranslationComplete,
  buttonLabel = "Translate",
}: TranslationButtonProps) {
  const [targetLang, setTargetLang] = useState<LanguageCode>("hi");
  const [isLoading, setIsLoading] = useState(false);
  const [translated, setTranslated] = useState(false);

  const handleTranslate = async () => {
    if (!textToTranslate) return;
    
    setIsLoading(true);
    setTranslated(false);

    try {
      const response = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: textToTranslate,
          targetLang,
          sourceLang: "en",
        }),
      });

      const data = await response.json();

      if (data.success) {
        onTranslationComplete(data.translatedText);
        setTranslated(true);
      } else {
        console.error("Translation failed:", data.error);
      }
    } catch (error) {
      console.error("Translation error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Select
        value={targetLang}
        onValueChange={(value) => {
          setTargetLang(value as LanguageCode);
          setTranslated(false);
        }}
      >
        <SelectTrigger className="w-full sm:w-[130px] h-8">
          <Globe className="w-3 h-3 mr-2" />
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {SUPPORTED_LANGUAGES.filter((l) => l.code !== "en").map((lang) => (
            <SelectItem key={lang.code} value={lang.code}>
              {lang.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Button
        variant="outline"
        size="sm"
        onClick={handleTranslate}
        disabled={isLoading || !textToTranslate}
      >
        {isLoading ? (
          <Loader2 className="w-3 h-3 mr-2 animate-spin" />
        ) : (
          <Globe className="w-3 h-3 mr-2" />
        )}
        {buttonLabel}
      </Button>
    </div>
  );
}