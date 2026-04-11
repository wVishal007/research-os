"use client";

import { useState, useEffect, useCallback, useRef } from "react";

interface UseTypewriterOptions {
  text: string;
  speed?: number;
  startDelay?: number;
  onComplete?: () => void;
}

interface UseTypewriterReturn {
  displayedText: string;
  isComplete: boolean;
  isTyping: boolean;
  progress: number;
  start: () => void;
  reset: () => void;
}

export function useTypewriter({
  text,
  speed = 30,
  startDelay = 0,
  onComplete,
}: UseTypewriterOptions): UseTypewriterReturn {
  const [displayedText, setDisplayedText] = useState("");
  const [isComplete, setIsComplete] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [progress, setProgress] = useState(0);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const indexRef = useRef(0);

  const clearTimeouts = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const start = useCallback(() => {
    if (!text || isComplete) return;

    setIsTyping(true);
    setDisplayedText("");
    setProgress(0);
    indexRef.current = 0;

    const startTimeout = setTimeout(() => {
      const typeNextChar = () => {
        if (indexRef.current < text.length) {
          const nextChar = text[indexRef.current];
          
          setDisplayedText((prev) => prev + nextChar);
          indexRef.current++;
          setProgress((indexRef.current / text.length) * 100);

          const delay = nextChar === "." || nextChar === "!" || nextChar === "?" 
            ? speed * 5 
            : nextChar === "," 
              ? speed * 3 
              : speed;

          timeoutRef.current = setTimeout(typeNextChar, delay);
        } else {
          setIsTyping(false);
          setIsComplete(true);
          setProgress(100);
          onComplete?.();
        }
      };

      typeNextChar();
    }, startDelay);

    timeoutRef.current = startTimeout;
  }, [text, isComplete, speed, startDelay, onComplete]);

  const reset = useCallback(() => {
    clearTimeouts();
    setDisplayedText("");
    setIsComplete(false);
    setIsTyping(false);
    setProgress(0);
    indexRef.current = 0;
  }, [clearTimeouts]);

  useEffect(() => {
    return () => clearTimeouts();
  }, [clearTimeouts]);

  useEffect(() => {
    if (text) {
      start();
    }
  }, [text]);

  return {
    displayedText,
    isComplete,
    isTyping,
    progress,
    start,
    reset,
  };
}

export function useTypewriterMultiple(
  items: string[],
  options?: Omit<UseTypewriterOptions, "text">,
) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [displayedTexts, setDisplayedTexts] = useState<string[]>([]);
  const [isComplete, setIsComplete] = useState(false);

  const currentText = items[currentIndex] || "";

  const { displayedText, isComplete: itemComplete } = useTypewriter({
    text: currentText,
    ...options,
    onComplete: () => {
      if (currentIndex < items.length - 1) {
        setDisplayedTexts((prev) => [...prev, displayedText]);
        setCurrentIndex((prev) => prev + 1);
      } else {
        setDisplayedTexts((prev) => [...prev, displayedText]);
        setIsComplete(true);
        options?.onComplete?.();
      }
    },
  });

  return {
    displayedTexts: [...displayedTexts, displayedText].join(" "),
    currentIndex,
    isComplete,
    progress: ((currentIndex + (itemComplete ? 1 : 0)) / items.length) * 100,
  };
}