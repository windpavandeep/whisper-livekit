"use client";

import { useEffect, useRef } from "react";

function getSpeechRecognition(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  return window.SpeechRecognition ?? window.webkitSpeechRecognition ?? null;
}

interface UseBrowserSpeechRecognitionOptions {
  enabled: boolean;
  language?: string;
  onResult: (text: string, isFinal: boolean) => void;
  onError?: (error: string) => void;
}

export function useBrowserSpeechRecognition({
  enabled,
  language = "en-US",
  onResult,
  onError,
}: UseBrowserSpeechRecognitionOptions) {
  const onResultRef = useRef(onResult);
  const onErrorRef = useRef(onError);
  const enabledRef = useRef(enabled);

  onResultRef.current = onResult;
  onErrorRef.current = onError;
  enabledRef.current = enabled;

  useEffect(() => {
    const SpeechRecognitionAPI = getSpeechRecognition();
    if (!enabled || !SpeechRecognitionAPI) {
      return;
    }

    const recognition = new SpeechRecognitionAPI();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = language;

    recognition.onresult = (event) => {
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        onResultRef.current(result[0]?.transcript ?? "", result.isFinal);
      }
    };

    recognition.onerror = (event) => {
      if (event.error !== "aborted" && event.error !== "no-speech") {
        onErrorRef.current?.(event.error);
      }
    };

    recognition.onend = () => {
      if (!enabledRef.current) return;
      try {
        recognition.start();
      } catch {
        // Recognition may already be starting.
      }
    };

    try {
      recognition.start();
    } catch {
      onErrorRef.current?.("failed-to-start");
    }

    return () => {
      enabledRef.current = false;
      recognition.onend = null;
      recognition.onerror = null;
      recognition.onresult = null;
      recognition.abort();
    };
  }, [enabled, language]);

  return {
    isSupported: typeof window !== "undefined" && !!getSpeechRecognition(),
  };
}
