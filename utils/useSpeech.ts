import { useState, useEffect, useCallback, useRef } from "react";

interface UseSpeechProps {
  onSpeechResult: (text: string) => void;
  language?: string;
}

export function useSpeech({ onSpeechResult, language = "en-US" }: UseSpeechProps) {
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Use 'any' type to avoid TS errors for vendor-prefixed SpeechRecognition
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = false;
        recognitionRef.current.interimResults = false;
        recognitionRef.current.lang = language;

        recognitionRef.current.onstart = () => {
          setIsListening(true);
          setError(null);
        };

        recognitionRef.current.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current.onerror = (event: any) => {
          console.warn("Speech recognition error:", event.error);
          
          let errorMessage = event.error;
          if (event.error === "network") {
            errorMessage = "Network error: Web Speech API may not be supported in this browser (try Chrome/Edge) or lacks connection.";
          }
          
          setError(errorMessage);
          setIsListening(false);
        };

        recognitionRef.current.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          onSpeechResult(transcript);
        };
      } else {
        setError("Speech recognition not supported in this browser.");
      }
    }
  }, [language, onSpeechResult]);

  const startListening = useCallback(() => {
    setError(null);
    try {
      if (recognitionRef.current) {
        recognitionRef.current.start();
      }
    } catch (e) {
      console.error(e);
      // Already started edge case
    }
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  }, []);

  const speak = useCallback((text: string, lang: string = "en-US", pitch: number = 1, rate: number = 1) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel(); // Cancel any ongoing speech
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = rate;
      utterance.pitch = pitch;
      window.speechSynthesis.speak(utterance);
    }
  }, []);

  return {
    isListening,
    error,
    startListening,
    stopListening,
    speak,
  };
}
