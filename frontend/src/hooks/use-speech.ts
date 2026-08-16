import { useState, useEffect, useCallback, useRef } from "react";
import { transcribeAudio } from "@/lib/api";

export function useSpeech(
  onFinalTranscript: (transcript: string) => void,
  lang: string = "English"
) {
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSupported, setIsSupported] = useState(true);
  const [interimText, setInterimText] = useState("");
  const [isTranscribingBackend, setIsTranscribingBackend] = useState(false);

  const recognitionRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const langRef = useRef(lang);
  useEffect(() => {
    langRef.current = lang;
  }, [lang]);

  const onFinalTranscriptRef = useRef(onFinalTranscript);
  useEffect(() => {
    onFinalTranscriptRef.current = onFinalTranscript;
  }, [onFinalTranscript]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      setIsSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true; // Enable real-time interim results
    
    recognition.onstart = () => {
      setIsListening(true);
      setError(null);
      setInterimText("");
    };
    
    recognition.onresult = async (event: any) => {
      let finalTranscript = "";
      let currentInterim = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          currentInterim += event.results[i][0].transcript;
        }
      }
      
      setInterimText(currentInterim);

      if (finalTranscript) {
        // If Tanglish, Hinglish, or non-English, attempt backend Groq Whisper refinement
        const currentLang = langRef.current;
        const isCodeMixedOrNonEng = ["Tanglish", "Hinglish", "Tamil", "Hindi", "Urdu", "Bengali", "Swiss German", "Arabic", "Kannada", "Malayalam", "Telugu", "Marathi", "Danish", "Italian", "Mandarin Chinese", "Chinese"].includes(currentLang);

        if (isCodeMixedOrNonEng && audioChunksRef.current.length > 0) {
          try {
            setIsTranscribingBackend(true);
            const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
            const backendTranscript = await transcribeAudio(audioBlob, currentLang);
            if (backendTranscript && backendTranscript.trim()) {
              onFinalTranscriptRef.current(backendTranscript.trim());
              setIsTranscribingBackend(false);
              return;
            }
          } catch (e) {
            console.warn("Backend Groq Whisper fallback failed, using browser WebSpeech result:", e);
          } finally {
            setIsTranscribingBackend(false);
          }
        }

        onFinalTranscriptRef.current(finalTranscript);
      }
    };
    
    recognition.onerror = (event: any) => {
      if (event.error === 'no-speech') {
        return;
      }
      setError(event.error);
      setIsListening(false);
      setInterimText("");
    };
    
    recognition.onend = () => {
      setIsListening(false);
      setInterimText("");
    };
    
    recognitionRef.current = recognition;
    
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []); 

  useEffect(() => {
    if (recognitionRef.current) {
      let bcp47 = "en-US";
      switch(lang) {
        case "Tamil": bcp47 = "ta-IN"; break;
        case "Hindi": bcp47 = "hi-IN"; break;
        case "Bengali": bcp47 = "bn-IN"; break;
        case "Kannada": bcp47 = "kn-IN"; break;
        case "Malayalam": bcp47 = "ml-IN"; break;
        case "Telugu": bcp47 = "te-IN"; break;
        case "Marathi": bcp47 = "mr-IN"; break;
        case "Tanglish":
        case "Hinglish": bcp47 = "en-IN"; break;
        case "Mandarin Chinese":
        case "Chinese": bcp47 = "zh-CN"; break;
        case "Japanese": bcp47 = "ja-JP"; break;
        case "Korean": bcp47 = "ko-KR"; break;
        case "Danish": bcp47 = "da-DK"; break;
        case "Italian": bcp47 = "it-IT"; break;
        case "French": bcp47 = "fr-FR"; break;
        case "German": bcp47 = "de-DE"; break;
        case "Urdu": bcp47 = "ur-PK"; break;
        case "Swiss German": bcp47 = "de-CH"; break;
        case "Spanish": bcp47 = "es-ES"; break;
        case "Portuguese": bcp47 = "pt-PT"; break;
        case "Brazilian": bcp47 = "pt-BR"; break;
        case "Arabic": bcp47 = "ar-SA"; break;
        case "Russian": bcp47 = "ru-RU"; break;
        default: bcp47 = "en-US";
      }
      recognitionRef.current.lang = bcp47;
    }
  }, [lang]);

  const toggleListening = useCallback(async () => {
    if (!recognitionRef.current) {
      setError("Speech recognition is not supported in this browser.");
      return;
    }
    
    if (isListening) {
      recognitionRef.current.stop();
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      }
    } else {
      try {
        audioChunksRef.current = [];
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          const mediaRecorder = new MediaRecorder(stream);
          mediaRecorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
              audioChunksRef.current.push(event.data);
            }
          };
          mediaRecorder.start(250);
          mediaRecorderRef.current = mediaRecorder;
        }

        recognitionRef.current.start();
      } catch (err) {
        console.error("Speech recognition start error:", err);
      }
    }
  }, [isListening]);

  return { isListening, toggleListening, error, isSupported, interimText, isTranscribingBackend };
}

