import { useEffect, useRef, useState, useCallback } from "react";

type SpeechRecognitionLike = any;

export function useVoiceInput(onFinal: (text: string) => void) {
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const supported =
    typeof window !== "undefined" &&
    !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

  const stop = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {}
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    setListening(false);
    setInterim("");
  }, []);

  const start = useCallback(() => {
    if (!supported) {
      setError("unsupported");
      return;
    }
    setError(null);
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const rec: SpeechRecognitionLike = new SR();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = "en-US";

    const resetSilence = () => {
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = setTimeout(() => stop(), 60000);
    };

    rec.onresult = (event: any) => {
      let interimTxt = "";
      let finalTxt = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) finalTxt += transcript;
        else interimTxt += transcript;
      }
      if (finalTxt) onFinal(finalTxt);
      setInterim(interimTxt);
      resetSilence();
    };
    rec.onerror = (e: any) => {
      setError(e?.error || "unknown");
      stop();
    };
    rec.onend = () => {
      setListening(false);
      setInterim("");
    };

    recognitionRef.current = rec;
    try {
      rec.start();
      setListening(true);
      resetSilence();
    } catch {
      setListening(false);
      setError("start-failed");
    }
  }, [supported, onFinal, stop]);

  const toggle = useCallback(() => {
    if (listening) stop();
    else start();
  }, [listening, start, stop]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && listening) stop();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [listening, stop]);

  useEffect(() => () => stop(), [stop]);

  const clearError = useCallback(() => setError(null), []);

  return { supported, listening, interim, error, clearError, start, stop, toggle };
}