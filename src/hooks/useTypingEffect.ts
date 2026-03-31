import { useState, useEffect, useRef } from "react";

/**
 * Hook that progressively reveals text character by character,
 * simulating a typing effect like ChatGPT.
 */
export function useTypingEffect(
  text: string,
  enabled: boolean = true,
  speed: number = 12 // ms per character
): { displayedText: string; isTyping: boolean } {
  const [displayedText, setDisplayedText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const indexRef = useRef(0);
  const prevTextRef = useRef("");

  useEffect(() => {
    if (!enabled || !text) {
      setDisplayedText(text || "");
      setIsTyping(false);
      return;
    }

    // If text changed (new content arrived), start typing from where we left off
    if (text !== prevTextRef.current) {
      // If it's a completely new message, reset
      if (!text.startsWith(prevTextRef.current)) {
        indexRef.current = 0;
        setDisplayedText("");
      }
      prevTextRef.current = text;
    }

    if (indexRef.current >= text.length) {
      setIsTyping(false);
      setDisplayedText(text);
      return;
    }

    setIsTyping(true);

    const timer = setInterval(() => {
      indexRef.current += 1;
      // Advance faster through whitespace/newlines
      while (
        indexRef.current < text.length &&
        (text[indexRef.current] === " " || text[indexRef.current] === "\n")
      ) {
        indexRef.current += 1;
      }

      const chunk = text.slice(0, indexRef.current);
      setDisplayedText(chunk);

      if (indexRef.current >= text.length) {
        clearInterval(timer);
        setIsTyping(false);
        setDisplayedText(text);
      }
    }, speed);

    return () => clearInterval(timer);
  }, [text, enabled, speed]);

  return { displayedText, isTyping };
}
