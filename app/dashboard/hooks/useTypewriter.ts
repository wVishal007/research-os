"use client";

import { useState, useEffect, useRef } from "react";

interface UseTypewriterOptions {
  speed?: number;
  enabled?: boolean;
  onComplete?: () => void;
}

export function useTypewriter(
  text: string,
  { speed = 25, enabled = true, onComplete }: UseTypewriterOptions = {}
) {
  const [displayed, setDisplayed] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const indexRef = useRef(0);
  const prevTextRef = useRef("");

  useEffect(() => {
    if (!enabled || !text) {
      setDisplayed(text || "");
      setIsTyping(false);
      return;
    }

    if (text === prevTextRef.current && indexRef.current >= text.length) {
      return;
    }

    if (text !== prevTextRef.current) {
      prevTextRef.current = text;
      indexRef.current = 0;
      setDisplayed("");
      setIsTyping(true);
    }

    if (indexRef.current >= text.length) {
      setIsTyping(false);
      onComplete?.();
      return;
    }

    const timer = setTimeout(() => {
      indexRef.current += 1;
      setDisplayed(text.slice(0, indexRef.current));

      if (indexRef.current >= text.length) {
        setIsTyping(false);
        onComplete?.();
      }
    }, speed);

    return () => clearTimeout(timer);
  }, [text, speed, enabled, onComplete]);

  return { displayed, isTyping };
}
