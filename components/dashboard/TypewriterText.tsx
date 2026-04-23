"use client";

import { useTypewriter as useTypewriterHook } from "@/lib/hooks/useTypewriter";

interface TypewriterTextProps {
  text: string;
  speed?: number;
  className?: string;
  onComplete?: () => void;
}

export function TypewriterText({ 
  text, 
  speed = 20, 
  className = "", 
  onComplete 
}: TypewriterTextProps) {
  const { displayedText, isComplete } = useTypewriterHook({
    text,
    speed,
    startDelay: 0,
    onComplete,
  });

  return (
    <span className={className}>
      {displayedText}
      {!isComplete && <span className="animate-pulse">|</span>}
    </span>
  );
}

interface TypewriterSectionProps {
  title: string;
  content: string;
  speed?: number;
}

export function TypewriterSection({ 
  title, 
  content, 
  speed = 15 
}: TypewriterSectionProps) {
  const { displayedText, isComplete } = useTypewriterHook({
    text: content,
    speed,
    startDelay: 500,
  });

  return (
    <div className="space-y-2">
      <h3 className="font-semibold">{title}</h3>
      <p className="text-muted-foreground whitespace-pre-wrap">
        {displayedText}
        {!isComplete && <span className="animate-pulse"> ▌</span>}
      </p>
    </div>
  );
}

export function useStreamingText() {
  const { displayedText, isTyping, progress, start, reset } = useTypewriterHook({
    text: "",
    speed: 10,
    startDelay: 0,
  });

  const appendText = (newText: string) => {
    start();
  };

  return {
    displayedText,
    isTyping,
    progress,
    appendText,
    reset,
  };
}