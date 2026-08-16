import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState, useCallback } from "react";
import { z } from "zod";
import { ArrowLeft, Check, ChevronDown, Copy, Download, ExternalLink, Flame, Globe, Send, Share2, Sparkles, Volume2, VolumeX, X, Mic, AudioLines, BookOpen } from "lucide-react";
import { OilLamp } from "@/components/OilLamp";
import { DustParticles } from "@/components/DustParticles";
import { BrandLogo } from "@/components/BrandLogo";
import { SiteFooter } from "@/components/SiteFooter";
import { ConnectivityBadge } from "@/components/ConnectivityBadge";
import { AuthMenu } from "@/components/AuthMenu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useSpeech } from "@/hooks/use-speech";
import { SpeechTokens } from "@/components/SpeechTokens";
import { scrollToWithBounce } from "@/lib/utils";
import emptyPalmLeavesImg from "@/assets/Empty_Palm_Leaves.png";
import { getAthigaramInfo } from "@/lib/athigaram";
import {
  fetchWisdomForQuery,
  sendChatMessage,
  type ChatHistoryMessage,
  type ChatStructuredResponse,
  type ChatResponse,
} from "@/lib/api";

const searchSchema = z.object({
  q: z.string().catch(""),
  lang: z.string().catch("English"),
});

export const Route = createFileRoute("/wisdom")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Wisdom — KuralMind AI" },
      {
        name: "description",
        content: "A Thirukkural chosen for your moment, with reflection and actions.",
      },
      { property: "og:title", content: "KuralMind AI — Wisdom" },
      {
        property: "og:description",
        content: "Ancient Tamil wisdom for the question you carry today.",
      },
    ],
  }),
  component: WisdomPage,
});

type ChatMsg = { role: "user" | "kural"; text?: string; structured?: ChatStructuredResponse };
type StoredConversation = {
  query: string;
  lang: string;
  kuralNumber: number;
  history: ChatHistoryMessage[];
};

const CONVERSATION_STORAGE_KEY = "kuralmind:wisdom-conversation";

const LOADING_SENTENCES = [
  "Searching the ancient scrolls…",
  "Listening for the right verse…",
  "Tracing the palm-leaf lines…",
  "Holding your question to the lamp…",
  "Finding a Kural for this moment…",
];

const CHAT_LANGUAGES = [
  "English", "Tamil", "Hindi", "Tanglish", "Hinglish", 
  "Kannada", "Malayalam", "Telugu", "Marathi",
  "Mandarin Chinese", "Chinese", "Japanese", "Korean", 
  "Danish", "Italian", "French", "German", "Urdu", "Swiss German",
  "Spanish", "Portuguese", "Arabic", "Russian"
];

function compactHistory(history: ChatHistoryMessage[]) {
  if (history.length <= 2) return history;
  return [...history.slice(0, 2), ...history.slice(2).slice(-6)];
}

function readConversation(
  query: string,
  lang: string,
  kuralNumber: number,
): ChatHistoryMessage[] | null {
  try {
    const raw = window.sessionStorage.getItem(CONVERSATION_STORAGE_KEY);
    if (!raw) return null;
    const stored = JSON.parse(raw) as StoredConversation;
    const validHistory =
      Array.isArray(stored.history) &&
      stored.history.every(
        (message) =>
          message &&
          (message.role === "user" || message.role === "assistant") &&
          typeof message.content === "string",
      );
    if (
      !validHistory ||
      stored.query !== query ||
      stored.lang !== lang ||
      stored.kuralNumber !== kuralNumber
    )
      return null;
    return compactHistory(stored.history);
  } catch {
    return null;
  }
}

function saveConversation(conversation: StoredConversation) {
  try {
    window.sessionStorage.setItem(CONVERSATION_STORAGE_KEY, JSON.stringify(conversation));
  } catch {
    // Storage can be unavailable (for example, in private browsing); keep the in-memory conversation.
  }
}

/** One-time migration: wipe any stored conversation whose history contains raw JSON. */
function clearCorruptedHistory() {
  try {
    const raw = window.sessionStorage.getItem(CONVERSATION_STORAGE_KEY);
    if (!raw) return;
    const stored = JSON.parse(raw) as StoredConversation;
    const corrupted =
      Array.isArray(stored.history) &&
      stored.history.some(
        (m) => typeof m.content === "string" && m.content.trim().startsWith("{"),
      );
    if (corrupted) window.sessionStorage.removeItem(CONVERSATION_STORAGE_KEY);
  } catch {
    // ignore
  }
}

/**
 * Removes any trailing JSON block that the LLM may have appended to its own
 * response text. For example:
 *   "Here is the answer.\n\n{\"response\":\"...\",\"intent\":\"...\"}"
 * becomes just: "Here is the answer."
 */
function stripTrailingJson(text: string): string {
  // Find the last '{' in the string and try to parse from there
  const lastBrace = text.lastIndexOf("{");
  if (lastBrace <= 0) return text;
  const before = text.slice(0, lastBrace).trimEnd();
  const maybeJson = text.slice(lastBrace);
  try {
    JSON.parse(maybeJson);
    // It IS valid JSON — strip it and return just the text before it
    return before.length > 0 ? before : text;
  } catch {
    return text;
  }
}

/** Strips a raw JSON wrapper (e.g. `{"response":"..."}`) and returns just the text. */
function extractText(value: string | undefined | null): string {
  if (!value) return "";
  const trimmed = value.trim();

  // Strip any trailing JSON block the LLM appended after the message text
  const withoutTrailingJson = stripTrailingJson(trimmed);

  // If the whole string was a JSON object, try to extract the text field from it
  if (withoutTrailingJson.startsWith("{")) {
    // Try JSON.parse first (works when LLM produces valid JSON)
    try {
      const parsed = JSON.parse(withoutTrailingJson);
      // Prefer known text keys; also guard against nested JSON strings
      const candidate =
        parsed.response ?? parsed.text ?? parsed.reply ?? parsed.answer ?? parsed.aiResponse;
      if (typeof candidate === "string" && candidate.trim().length > 0) {
        // The extracted value itself might have another trailing JSON block
        return stripTrailingJson(candidate.trim());
      }
    } catch {
      // JSON.parse failed — the LLM produced a JSON-like string with invalid escaping.
      // Fall through to regex extraction.
    }

    // Regex fallback: extract value of "response" key even in malformed JSON.
    // Handles strings with unescaped characters, apostrophes, etc.
    const match = withoutTrailingJson.match(/"(?:response|text|reply|answer|aiResponse)"\s*:\s*"([\s\S]*?)"\s*[,}]/);
    if (match) return stripTrailingJson(match[1].replace(/\\n/g, "\n").replace(/\\"/g, '"').trim());

    // Last resort: strip the outer braces and return whatever is inside
    return withoutTrailingJson.replace(/^\{/, "").replace(/\}$/, "").trim();
  }

  return withoutTrailingJson;
}

function structuredReplyContent(reply: ChatStructuredResponse) {
  return [
    reply.ancientWisdom,
    reply.modernInterpretation,
    reply.todayAction,
    reply.reflectionQuestion,
    reply.closingMessage,
  ]
    .filter(Boolean)
    .join("\n\n");
}

function WisdomPage() {
  const { q, lang } = Route.useSearch();
  const navigate = useNavigate();

  const [kural, setKural] = useState<ChatResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [chat, setChat] = useState<ChatMsg[]>([]);
  const [conversationHistory, setConversationHistory] = useState<ChatHistoryMessage[]>([]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isCardCopied, setIsCardCopied] = useState(false);
  const [isLimitDialogOpen, setIsLimitDialogOpen] = useState(false);
  const [selectedKuralNumber, setSelectedKuralNumber] = useState<number | null>(null);
  // Ref so the load effect can read the current kural number without re-triggering
  const selectedKuralNumberRef = useRef<number | null>(null);
  const [followUp, setFollowUp] = useState("");
  const [speechWords, setSpeechWords] = useState<string[]>([]);
  const [speechPhase, setSpeechPhase] = useState<'idle' | 'floating' | 'flying'>('idle');
  const pendingTextRef = useRef('');
  const flyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleTranscript = useCallback((text: string) => {
    pendingTextRef.current = text;
    const words = text.trim().split(/\s+/).filter(Boolean);
    if (words.length > 0) {
      setSpeechWords(words);
    }
    setSpeechPhase('flying');
    const flyDuration = Math.min(words.length * 18, 120) + 280;
    if (flyTimerRef.current) clearTimeout(flyTimerRef.current);
    flyTimerRef.current = setTimeout(() => {
      setFollowUp((prev) => (prev ? prev + ' ' + pendingTextRef.current : pendingTextRef.current));
      setSpeechWords([]);
      setSpeechPhase('idle');
      pendingTextRef.current = '';
    }, flyDuration);
  }, []);

  const { isListening, toggleListening, isSupported, interimText } = useSpeech(handleTranscript, lang);

  const displayValue = followUp;

  useEffect(() => {
    if (!isListening) {
      if (speechPhase !== 'flying') {
        setSpeechWords([]);
        setSpeechPhase('idle');
      }
      return;
    }
    if (interimText && speechPhase !== 'flying') {
      const words = interimText.trim().split(/\s+/).filter(Boolean);
      if (words.length > 0) {
        setSpeechWords(words);
        setSpeechPhase('floating');
      }
    }
  }, [interimText, isListening, speechPhase]);


  const [isChatLoading, setIsChatLoading] = useState(false);
  const [loadingLineIndex, setLoadingLineIndex] = useState(0);

  // UX guidance: detect scroll to hide bottom floating scroll prompt
  const [showScrollCue, setShowScrollCue] = useState(true);
  const [activeHighlightSection, setActiveHighlightSection] = useState<string | null>(null);
  const kuralRef = useRef<HTMLDivElement>(null);
  const reflectionRef = useRef<HTMLDivElement>(null);
  const chatRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 150) {
        setShowScrollCue(false);
      } else {
        setShowScrollCue(true);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (ref: React.RefObject<HTMLDivElement | null>, sectionKey?: string) => {
    if (ref.current) {
      scrollToWithBounce(ref, 750, 35);
      if (sectionKey) {
        setActiveHighlightSection(sectionKey);
        setTimeout(() => setActiveHighlightSection(null), 2500);
      }
    }
  };

  useEffect(() => {
    if (!isLoading) {
      setLoadingLineIndex(0);
      return;
    }
    const id = window.setInterval(() => {
      setLoadingLineIndex((i) => (i + 1) % LOADING_SENTENCES.length);
    }, 1000);
    return () => window.clearInterval(id);
  }, [isLoading]);

  // When the query changes (new question), reset the pinned kural so the
  // backend can select a fresh verse for the new query.
  const prevQRef = useRef<string>(q);
  useEffect(() => {
    if (prevQRef.current !== q) {
      selectedKuralNumberRef.current = null;
      prevQRef.current = q;
    }
  }, [q]);

  useEffect(() => {
    let mounted = true;
    async function load() {
      setIsLoading(true);
      setError("");
      try {
        clearCorruptedHistory();
        const initialQuery = q || "default";
        // If a Kural is already selected (language switch), pin to the same verse.
        // But if query changed, the ref was already cleared so a new verse is picked.
        const currentKuralNumber = selectedKuralNumberRef.current ?? undefined;
        const data = await fetchWisdomForQuery(initialQuery, lang, currentKuralNumber);
        if (mounted) {
          const storedHistory = readConversation(initialQuery, lang, data.kuralNumber);
          // Ensure aiResponse is always clean text, never a raw JSON string
          data.aiResponse = extractText(data.aiResponse);
          const history = storedHistory || [
            { role: "user" as const, content: initialQuery },
            { role: "assistant" as const, content: extractText(data.aiResponse) },
          ];
          setKural(data);
          setSelectedKuralNumber(data.kuralNumber);
          selectedKuralNumberRef.current = data.kuralNumber;
          setConversationHistory(history);
          setChat(
            history.slice(2).map((message) => ({
              role: message.role === "user" ? "user" : "kural",
              // Always run extractText when rehydrating from sessionStorage — old
              // entries may contain raw JSON from a previous version of the code.
              text: extractText(message.content),
            })),
          );
          if (!storedHistory) {
            saveConversation({ query: initialQuery, lang, kuralNumber: data.kuralNumber, history });
          }
        }
      } catch (err: any) {
        if (mounted) {
          if (err.message && (err.message.includes("429") || err.message.toLowerCase().includes("limit"))) {
            setIsLimitDialogOpen(true);
          } else {
            setError(err.message || "The lamp flickered and went out.");
          }
        }
      } finally {
        if (mounted) setIsLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [q, lang]);

  const copyToClipboard = async (text: string): Promise<boolean> => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      /* fallback below */
    }
    try {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.position = "fixed";
      textArea.style.left = "-999999px";
      textArea.style.top = "-999999px";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      const successful = document.execCommand("copy");
      textArea.remove();
      return successful;
    } catch {
      return false;
    }
  };

  const handleSpeak = () => {
    if (!kural || typeof window === "undefined" || !("speechSynthesis" in window)) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();

    const tamilText = `${kural.tamilLine1} ${kural.tamilLine2}`;
    const englishText = kural.simpleMeaning || kural.translation || "";

    const voices = window.speechSynthesis.getVoices();
    const tamilVoice = voices.find((v) => v.lang.toLowerCase().includes("ta"));

    const textToSpeak = tamilVoice ? tamilText : `${tamilText}. ${englishText}`;
    const u = new SpeechSynthesisUtterance(textToSpeak);
    u.lang = tamilVoice ? "ta-IN" : "en-US";
    if (tamilVoice) u.voice = tamilVoice;
    u.rate = 0.85;

    u.onend = () => setIsSpeaking(false);
    u.onerror = () => {
      setIsSpeaking(false);
      // Failover attempt with English pronunciation if browser speech engine crashes on Tamil
      try {
        const engU = new SpeechSynthesisUtterance(englishText);
        engU.lang = "en-US";
        engU.onend = () => setIsSpeaking(false);
        engU.onerror = () => setIsSpeaking(false);
        setIsSpeaking(true);
        window.speechSynthesis.speak(engU);
      } catch {
        setIsSpeaking(false);
      }
    };

    setIsSpeaking(true);
    window.speechSynthesis.speak(u);
  };

  const formatThirukkuralLines = (l1?: string, l2?: string) => {
    const text = `${l1 || ""} ${l2 || ""}`.trim();
    const words = text.split(/\s+/).filter(Boolean);
    if (words.length >= 4) {
      return {
        line1: words.slice(0, 4).join(" "),
        line2: words.slice(4).join(" "),
      };
    }
    return { line1: l1 || "", line2: l2 || "" };
  };

  const handleShare = () => {
    if (!kural) return;
    setIsShareModalOpen(true);
  };

  const generateOlaiChuvadiImageBlob = async (): Promise<{ blob: Blob; filename: string } | null> => {
    if (!kural) return null;
    const filename = `kuralmind-leaf-${kural.kuralNumber}.png`;
    const cardEl = typeof document !== "undefined" ? document.getElementById("olai-chuvadi-card") : null;

    if (cardEl && typeof window !== "undefined") {
      try {
        let html2canvasLib = (window as any).html2canvas;
        if (!html2canvasLib) {
          await new Promise<void>((resolve, reject) => {
            const script = document.createElement("script");
            script.src = "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js";
            script.onload = () => {
              html2canvasLib = (window as any).html2canvas;
              resolve();
            };
            script.onerror = () => reject(new Error("Failed to load html2canvas script"));
            document.head.appendChild(script);
          });
        }

        if (html2canvasLib) {
          const canvas = await html2canvasLib(cardEl, {
            scale: 2,
            useCORS: true,
            allowTaint: true,
            backgroundColor: null,
            logging: false,
          });

          return new Promise((resolve) => {
            canvas.toBlob((blob: Blob | null) => {
              if (blob) resolve({ blob, filename });
              else resolve(null);
            }, "image/png");
          });
        }
      } catch {
        /* Fall back to manual canvas drawing if DOM capture fails */
      }
    }

    const formatted = formatThirukkuralLines(kural.tamilLine1, kural.tamilLine2);

    if (typeof document !== "undefined" && document.fonts) {
      try {
        await document.fonts.ready;
      } catch {
        /* proceed if font loading check fails */
      }
    }

    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 700;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    try {
      const img = new Image();
      img.crossOrigin = "anonymous";
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = emptyPalmLeavesImg;
      });

      // 1. Background Image
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      // 2. Top Header Bar (Broader & Bigger)
      const athigaram = getAthigaramInfo(kural.kuralNumber, kural.chapter, kural.chapterEnglish);
      const headerHeight = 110;
      ctx.fillStyle = "rgba(34, 18, 7, 0.96)";
      ctx.fillRect(0, 0, canvas.width, headerHeight);

      ctx.strokeStyle = "rgba(180, 120, 50, 0.75)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, headerHeight);
      ctx.lineTo(canvas.width, headerHeight);
      ctx.stroke();

      // Brand Title
      ctx.fillStyle = "#fce8b3";
      ctx.font = "bold 26px serif";
      ctx.textAlign = "left";
      ctx.fillText("KURALMIND AI • ஓலைச்சுவடி", 45, 46);

      // Kural Number
      ctx.fillStyle = "#ebd6a7";
      ctx.font = "bold 22px serif";
      ctx.textAlign = "right";
      ctx.fillText(`KURAL № ${kural.kuralNumber}`, canvas.width - 45, 46);

      // Header Divider Line
      ctx.strokeStyle = "rgba(139, 90, 43, 0.4)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(45, 64);
      ctx.lineTo(canvas.width - 45, 64);
      ctx.stroke();

      // Chapter Line
      ctx.fillStyle = "#d4af37";
      ctx.font = "bold 16px 'Noto Sans Tamil', sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(`அதிகாரம்: ${athigaram.tamilName}`, 45, 92);

      ctx.fillStyle = "#ebd6a7";
      ctx.font = "bold 15px serif";
      ctx.textAlign = "right";
      ctx.fillText(`CH. ${athigaram.chapterNumber} • ${athigaram.englishName.toUpperCase()}`, canvas.width - 45, 92);

      // 3. Tamil Couplet inside Wooden Plank (Center)
      ctx.fillStyle = "#1a0c02";
      ctx.font = "900 32px 'Noto Sans Tamil', sans-serif";
      ctx.textAlign = "center";
      ctx.shadowColor = "rgba(255, 248, 220, 0.95)";
      ctx.shadowBlur = 4;
      ctx.fillText(formatted.line1, canvas.width / 2, 255);
      ctx.fillText(formatted.line2, canvas.width / 2, 310);

      ctx.shadowColor = "transparent";

      // Helper function to wrap text inside canvas box
      const wrapTextLines = (textStr: string, maxW: number, fontStr: string): string[] => {
        ctx.font = fontStr;
        const words = textStr.split(" ");
        const lines: string[] = [];
        let curr = "";

        for (let i = 0; i < words.length; i++) {
          const test = curr ? `${curr} ${words[i]}` : words[i];
          if (ctx.measureText(test).width > maxW && curr) {
            lines.push(curr);
            curr = words[i];
          } else {
            curr = test;
          }
        }
        if (curr) lines.push(curr);
        return lines;
      };

      // 4. Meaning Card Box (Bottom Parchment Area — Y = 425)
      const bW = 960;
      const maxTextW = bW - 80;
      const bY = 425;

      const tamText = kural.simpleMeaningTamil ? `தமிழ் விளக்கம்: ${kural.simpleMeaningTamil}` : "";
      const tamLines = tamText ? wrapTextLines(tamText, maxTextW, "bold 15px 'Noto Sans Tamil', sans-serif") : [];

      const engText = `"${kural.simpleMeaning || kural.translation}"`;
      const engLines = wrapTextLines(engText, maxTextW, "italic bold 16px serif");

      const tamLH = 22;
      const engLH = 22;
      const calculatedH = 24 + (tamLines.length * tamLH) + (tamLines.length ? 14 : 0) + (engLines.length * engLH) + 16;
      const bH = Math.max(150, calculatedH);
      const bX = (canvas.width - bW) / 2;

      ctx.fillStyle = "rgba(32, 17, 8, 0.95)";
      ctx.beginPath();
      if ("roundRect" in ctx && typeof ctx.roundRect === "function") {
        ctx.roundRect(bX, bY, bW, bH, 18);
      } else {
        ctx.rect(bX, bY, bW, bH);
      }
      ctx.fill();
      ctx.strokeStyle = "rgba(180, 120, 50, 0.7)";
      ctx.lineWidth = 2;
      ctx.stroke();

      let currentY = bY + 26;

      // Draw Tamil Meaning lines
      if (tamLines.length > 0) {
        ctx.fillStyle = "#fef3c7";
        ctx.font = "bold 15px 'Noto Sans Tamil', sans-serif";
        ctx.textAlign = "center";
        for (const line of tamLines) {
          ctx.fillText(line, canvas.width / 2, currentY);
          currentY += tamLH;
        }
        currentY += 4;

        // Divider line inside meaning box
        ctx.strokeStyle = "rgba(139, 90, 43, 0.4)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(bX + 40, currentY);
        ctx.lineTo(bX + bW - 40, currentY);
        ctx.stroke();
        currentY += 18;
      }

      // Draw English Meaning lines
      ctx.fillStyle = "#fce8b3";
      ctx.font = "italic bold 16px serif";
      ctx.textAlign = "center";
      for (const line of engLines) {
        ctx.fillText(line, canvas.width / 2, currentY);
        currentY += engLH;
      }

      // 5. Footer Bar
      const footerHeight = 60;
      ctx.fillStyle = "rgba(20, 10, 4, 0.98)";
      ctx.fillRect(0, canvas.height - footerHeight, canvas.width, footerHeight);

      ctx.fillStyle = "#d4af37";
      ctx.font = "bold 15px monospace";
      ctx.textAlign = "left";
      const shareUrl = typeof window !== "undefined" ? window.location.href : "https://kuralmind.ai";
      ctx.fillText(`🌿 KuralMind AI: ${shareUrl}`, 45, canvas.height - 24);

      const filename = `kuralmind-leaf-${kural.kuralNumber}.png`;
      return new Promise((resolve) => {
        canvas.toBlob((blob) => {
          if (blob) resolve({ blob, filename });
          else resolve(null);
        }, "image/png");
      });
    } catch {
      return null;
    }
  };

  const handleDownloadImage = async () => {
    const res = await generateOlaiChuvadiImageBlob();
    if (res) {
      const url = URL.createObjectURL(res.blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = res.filename;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  const handleNativeShare = async () => {
    if (!kural) return;
    const formatted = formatThirukkuralLines(kural.tamilLine1, kural.tamilLine2);
    const shareUrl = typeof window !== "undefined" ? window.location.href : "https://kuralmind.ai";
    const athigaram = getAthigaramInfo(kural.kuralNumber, kural.chapter, kural.chapterEnglish);
    const chLabel = `அதிகாரம்: ${athigaram.tamilName} • ${athigaram.englishName}`;

    const shareTitle = `Thirukkural № ${kural.kuralNumber}`;
    const shareText = `📜 Thirukkural № ${kural.kuralNumber} (${chLabel})\n\n${formatted.line1}\n${formatted.line2}\n\nMeaning:\n"${kural.simpleMeaning || kural.translation}"\n\n🌿 Read on KuralMind AI:\n${shareUrl}`;

    const imgRes = await generateOlaiChuvadiImageBlob();

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        if (imgRes && navigator.canShare) {
          const file = new File([imgRes.blob], imgRes.filename, { type: "image/png" });
          if (navigator.canShare({ files: [file] })) {
            await navigator.share({
              title: shareTitle,
              text: shareText,
              files: [file],
            });
            return;
          }
        }
        await navigator.share({
          title: shareTitle,
          text: shareText,
        });
        return;
      } catch {
        /* User cancelled or share unhandled */
      }
    }
    // Fallback: download PNG image and copy link
    if (imgRes) await handleDownloadImage();
    await copyVisitingCardContent();
  };

  const copyVisitingCardContent = async () => {
    if (!kural) return;
    const formatted = formatThirukkuralLines(kural.tamilLine1, kural.tamilLine2);
    const shareUrl = typeof window !== "undefined" ? window.location.href : "https://kuralmind.ai";
    const athigaram = getAthigaramInfo(kural.kuralNumber, kural.chapter, kural.chapterEnglish);
    const chLabel = `அதிகாரம்: ${athigaram.tamilName} • ${athigaram.englishName}`;

    const cardText = `📜 ANCIENT PALM LEAF SCROLL (ஓலைச்சுவடி)\n\nKURAL № ${kural.kuralNumber} | ${chLabel}\n\n${formatted.line1}\n${formatted.line2}\n\nMeaning:\n"${kural.simpleMeaning || kural.translation}"\n\n🌿 Read on KuralMind AI: ${shareUrl}`;

    const success = await copyToClipboard(cardText);
    if (success) {
      setIsCardCopied(true);
      setTimeout(() => setIsCardCopied(false), 2500);
    }
  };

  const handleFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = followUp.trim();
    if (!text || isChatLoading) return;

    const kuralNumber = selectedKuralNumber ?? kural?.kuralNumber;
    if (!kuralNumber) return;
    const historyWithMessage = compactHistory([
      ...conversationHistory,
      { role: "user", content: text },
    ]);

    setChat((c) => [...c, { role: "user", text }]);
    setFollowUp("");
    setIsChatLoading(true);

    try {
      const reply = await sendChatMessage(text, lang, kuralNumber, historyWithMessage);
      // Always strip any remaining JSON wrapper from string replies before rendering
      const cleanReply = typeof reply === "string" ? extractText(reply) : reply;
      const assistantMessage =
        typeof cleanReply === "string" ? cleanReply : structuredReplyContent(cleanReply);
      // Store clean text in history — never raw JSON — so it doesn't confuse the
      // LLM on the next turn and doesn't leak back into the UI on reload.
      const cleanAssistantMessage = extractText(assistantMessage);
      const updatedHistory = compactHistory([
        ...historyWithMessage,
        { role: "assistant", content: cleanAssistantMessage },
      ]);
      setConversationHistory(updatedHistory);
      saveConversation({ query: q || "default", lang, kuralNumber, history: updatedHistory });
      if (typeof cleanReply === "string") {
        setChat((c) => [...c, { role: "kural", text: cleanReply }]);
      } else {
        setChat((c) => [...c, { role: "kural", structured: cleanReply }]);
      }
    } catch (err: any) {
      if (err.message && (err.message.includes("429") || err.message.toLowerCase().includes("limit"))) {
        setIsLimitDialogOpen(true);
      } else {
        setChat((c) => [
          ...c,
          {
            role: "kural",
            text: "The lamp flickered. I could not reach the ancient wisdom. (Error connecting to backend)",
          },
        ]);
      }
    } finally {
      setIsChatLoading(false);
    }
  };

  return (
    <main className="brass-frame relative min-h-screen overflow-hidden">
      <DustParticles />

      {/* Header */}
      <header className="relative z-10 mx-auto flex max-w-4xl items-center justify-between gap-1.5 sm:gap-4 px-3 sm:px-6 py-3 sm:py-6">
        <button
          onClick={() => navigate({ to: "/" })}
          className="inline-flex items-center gap-1 sm:gap-2 text-[10px] sm:text-xs uppercase tracking-[0.15em] sm:tracking-[0.25em] text-muted-foreground transition hover:text-gold shrink-0"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span className="hidden xs:inline">Return</span>
        </button>
        <Link to="/" className="transition hover:opacity-90 shrink-0">
          <BrandLogo size={32} showWordmark />
        </Link>
        <div className="shrink-0"><AuthMenu /></div>
      </header>

      {/* The user's query */}
      <section className="relative z-10 mx-auto max-w-2xl px-6 text-center">
        <p className="font-display text-[10px] tracking-[0.4em] text-gold/70">YOUR QUERY</p>
        <p className="mt-3 font-serif-alt text-lg italic text-muted-foreground sm:text-xl">
          "{q || "What does the lamp wish to say tonight?"}"
        </p>

        <div className="mt-8 inline-flex items-center gap-3 text-xs uppercase tracking-[0.3em] text-flame/80">
          <Flame className="h-3.5 w-3.5 animate-flame" />
          {isLoading ? "The lamp is seeking..." : "The lamp has chosen a verse"}
          <Flame className="h-3.5 w-3.5 animate-flame" />
        </div>
      </section>

      {isLoading && (
        <section className="relative z-10 mx-auto mt-10 flex max-w-3xl flex-col items-center justify-center px-6 text-center">
          <div className="relative">
            <div className="pointer-events-none absolute inset-0 scale-150 rounded-full bg-flame/15 blur-2xl" />
            <OilLamp size={88} />
          </div>
          <p
            key={loadingLineIndex}
            className="loading-line mt-6 min-h-[1.75rem] font-serif-alt text-lg italic text-muted-foreground"
            aria-live="polite"
          >
            {LOADING_SENTENCES[loadingLineIndex]}
          </p>
        </section>
      )}

      {error && !isLoading && (
        <section className="relative z-10 mx-auto mt-10 flex max-w-3xl flex-col items-center justify-center px-6 text-center">
          <p className="font-serif-alt text-lg text-red-400/80">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-6 rounded-full border border-border bg-card/50 px-6 py-2 text-sm text-muted-foreground transition hover:border-gold/50 hover:text-gold"
          >
            Try Again
          </button>
        </section>
      )}

      {!isLoading && !error && kural && (
        <>
          {/* Kural scroll */}
          <section ref={kuralRef} className="relative z-10 mx-auto mt-6 sm:mt-10 max-w-5xl px-2 sm:px-6 scroll-mt-10">
            <div className={`parchment-card animate-scroll-unfold px-3 py-6 sm:p-14 transition-all duration-700 ${
              activeHighlightSection === 'kural' ? "shadow-[0_0_40px_rgba(212,175,55,0.5)] ring-2 ring-gold scale-[1.005]" : ""
            }`}>
              <div
                className="mb-6 sm:mb-8 flex items-center justify-between font-display text-[9px] sm:text-[10px] uppercase tracking-[0.2em] sm:tracking-[0.3em]"
                style={{ color: "oklch(0.4 0.06 50)" }}
              >
                <span>Kural №{kural.kuralNumber}</span>
                <span>
                  {kural.chapterEnglish} • {kural.chapter}
                </span>
              </div>

              <div
                className="font-tamil text-center font-bold leading-relaxed text-ink"
                style={{
                  fontSize: "clamp(11px, 3.1vw, 32px)",
                  animation: "ink-reveal 1s ease-out 0.2s both",
                }}
              >
                {(() => {
                  const formatted = formatThirukkuralLines(kural.tamilLine1, kural.tamilLine2);
                  return (
                    <>
                      <span className="block whitespace-nowrap">{formatted.line1}</span>
                      <span className="block whitespace-nowrap mt-1">{formatted.line2}</span>
                    </>
                  );
                })()}
              </div>

              <div
                className="mt-10 pt-8"
                style={{
                  animation: "ink-reveal 1s ease-out 0.6s both",
                  borderTop: "1px solid oklch(0.5 0.07 55 / 0.25)",
                }}
              >
                <div className="max-w-3xl mx-auto text-center">
                  <p
                    className="font-display text-[12px] uppercase tracking-[0.3em] mb-4"
                    style={{ color: "oklch(0.4 0.06 50)" }}
                  >
                    Meaning
                  </p>

                  {/* English — simple AI meaning when available, literal translation as fallback */}
                  <p className="font-serif-alt text-2xl leading-relaxed text-ink/90 lg:text-3xl">
                    {kural.simpleMeaning || kural.translation}
                  </p>
                  {kural.simpleMeaning && kural.translation && (
                    <p className="mt-2 font-display text-[11px] tracking-[0.2em] text-ink/40 uppercase">
                      Literal: {kural.translation}
                    </p>
                  )}

                  {/* Tamil meaning — from mv field (Mu. Varadarajan), always available */}
                  {kural.simpleMeaningTamil && (
                    <div className="mt-6 pt-5" style={{ borderTop: "1px solid oklch(0.5 0.07 55 / 0.15)" }}>
                      <p
                        className="font-display text-[11px] uppercase tracking-[0.3em] mb-3"
                        style={{ color: "oklch(0.4 0.06 50)" }}
                      >
                        தமிழ் விளக்கம்
                      </p>
                      <p className="font-tamil text-xl leading-relaxed text-ink/85 lg:text-2xl">
                        {kural.simpleMeaningTamil}
                      </p>
                    </div>
                  )}

                  {kural.explanation && !kural.simpleMeaning && kural.explanation !== kural.simpleMeaning && (
                    <p className="mt-6 font-serif-alt text-xl leading-relaxed text-ink/70 lg:text-2xl">
                      <span className="italic">Explanation:</span> {kural.explanation}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 pt-5" style={{ borderTop: "1px solid oklch(0.5 0.07 55 / 0.2)" }}>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => scrollToSection(reflectionRef, 'reflection')}
                    className="ink-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium text-ink transition hover:border-gold/60 hover:bg-gold/10 cursor-pointer"
                    title="Jump to Modern Reflection"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-gold" />
                    <span>Reflection ↓</span>
                  </button>
                  <button
                    onClick={() => scrollToSection(chatRef, 'chat')}
                    className="ink-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium text-ink transition hover:border-gold/60 hover:bg-gold/10 cursor-pointer"
                    title="Jump to Speak with Lamp Chat"
                  >
                    <OilLamp size={14} />
                    <span>Speak with Lamp ↓</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={handleSpeak}
                    className={`ink-pill inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-medium text-ink transition ${
                      isSpeaking ? "border-gold/60 bg-gold/20 text-gold" : ""
                    }`}
                    title={isSpeaking ? "Click to stop pronunciation" : "Listen to Tamil pronunciation"}
                  >
                    {isSpeaking ? (
                      <>
                        <VolumeX className="h-3.5 w-3.5 animate-pulse text-gold" />
                        <span>Stop Audio</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>Pronounce</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={handleShare}
                    className={`ink-pill inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-medium text-ink transition ${
                      isCopied ? "border-emerald-500/50 bg-emerald-500/10 text-emerald-600" : ""
                    }`}
                    title="Share or copy Thirukkural"
                  >
                    {isCopied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        <span>Link & Verse Copied!</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="h-3.5 w-3.5" />
                        <span>Share</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Modern Reflection */}
          <section ref={reflectionRef} className="relative z-10 mx-auto mt-10 max-w-5xl px-6 scroll-mt-10">
            <div className={`relative rounded-lg border bg-card/60 p-8 backdrop-blur-sm sm:p-10 transition-all duration-700 ${
              activeHighlightSection === 'reflection'
                ? "border-gold shadow-[0_0_35px_rgba(212,175,55,0.5)] scale-[1.01]"
                : "border-border"
            }`}>
              <div className="absolute -top-3 left-8 bg-background px-4 font-display text-[11px] tracking-[0.4em] text-gold">
                MODERN REFLECTION
              </div>
              <p className="font-serif-alt text-xl leading-relaxed text-foreground/90 lg:text-2xl">
                {extractText(kural.aiResponse)}
              </p>
            </div>
          </section>

          {/* Follow-up chat */}
          <section ref={chatRef} className="relative z-10 mx-auto mt-12 max-w-5xl px-6 scroll-mt-10">
            <div className={`overflow-hidden rounded-2xl border bg-stone-950/80 shadow-2xl transition-all duration-700 ${
              activeHighlightSection === 'chat'
                ? "border-gold shadow-[0_0_40px_rgba(212,175,55,0.6)] scale-[1.01]"
                : "border-gold/15"
            }`}>
              <div className="p-5 pb-0 mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <OilLamp size={36} />
                  <div>
                    <p className="font-display text-sm tracking-[0.2em] text-gold">
                      Speak further with the Kural
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Ask it to be simpler, or to be honest about your situation.
                    </p>
                  </div>
                </div>

                {/* Language Toggle for AI reflection & chat */}
                <Select
                  value={lang}
                  onValueChange={(value) =>
                    navigate({ from: "/wisdom", search: (prev) => ({ ...prev, lang: value }) })
                  }
                >
                  <SelectTrigger
                    className="w-[155px] border-gold/30 bg-stone-900/90 text-amber-100/90 hover:border-gold/60 focus:ring-gold/50 font-display text-xs tracking-wider uppercase shadow-md shadow-black/40"
                    aria-label="Response language"
                  >
                    <div className="flex items-center gap-1.5 truncate">
                      <Globe className="h-3.5 w-3.5 text-gold/80 shrink-0" />
                      <SelectValue placeholder="Language" />
                    </div>
                  </SelectTrigger>
                  <SelectContent className="border border-gold/35 bg-[#170c06]/98 text-amber-100 backdrop-blur-md shadow-[0_12px_40px_rgba(0,0,0,0.92),0_0_25px_rgba(212,175,55,0.18)] max-h-64 overflow-y-auto">
                    {CHAT_LANGUAGES.map((language) => (
                      <SelectItem
                        key={language}
                        value={language}
                        className="focus:bg-gold/20 focus:text-gold data-[state=checked]:text-gold data-[state=checked]:bg-gold/15 cursor-pointer py-2 text-xs uppercase tracking-wider font-display transition-colors"
                      >
                        {language}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="chat-manuscript-list bg-stone-950/70 p-5">
                {chat.length === 0 && (
                  <p className="text-sm italic text-muted-foreground/70">
                    The lamp listens. Begin when you are ready.
                  </p>
                )}
                {chat.map((m, i) => (
                  <div key={i} className={`manuscript-entry ${m.role === "user" ? "manuscript-entry--user" : "manuscript-entry--kural"}`}>
                    <div
                      className={
                        m.role === "user"
                          ? "palm-leaf palm-leaf-user ml-auto max-w-[82%] text-[15px] leading-relaxed"
                          : "palm-leaf mr-auto max-w-[82%] text-[15px] leading-relaxed"
                      }
                    >
                    {m.structured ? (
                      <div className="relative z-10 space-y-4">
                        <div className="mb-2 border-b border-gold/20 pb-3">
                          <span className="font-display text-[10px] uppercase tracking-[0.2em] text-gold/70">
                            Kural №{m.structured.selectedKuralNumber}
                          </span>
                          <p className="mt-1 text-[15px] italic text-[#ebdcb5]/80">
                            "{m.structured.ancientWisdom}"
                          </p>
                        </div>

                        <div>
                          <p className="font-serif-alt text-base leading-relaxed text-[#ebdcb5]/95">
                            {m.structured.modernInterpretation}
                          </p>
                        </div>

                        {m.structured.todayAction && (
                          <div className="mt-4 rounded-md border border-gold/10 bg-black/20 p-4 shadow-sm">
                            <p className="mb-1.5 font-display text-[10px] tracking-[0.2em] text-flame/90">
                              ACTION FOR TODAY
                            </p>
                            <p className="text-[14px] leading-relaxed text-[#ebdcb5]/90">
                              {m.structured.todayAction}
                            </p>
                          </div>
                        )}

                        {m.structured.reflectionQuestion && (
                          <div className="mt-2 rounded-md border border-gold/10 bg-black/20 p-4 shadow-sm">
                            <p className="mb-1.5 font-display text-[10px] tracking-[0.2em] text-gold/90">
                              REFLECTION
                            </p>
                            <p className="font-serif-alt text-[15px] italic leading-relaxed text-[#ebdcb5]/90">
                              {m.structured.reflectionQuestion}
                            </p>
                          </div>
                        )}

                        {m.structured.closingMessage && (
                          <p className="mt-5 text-center font-serif-alt text-sm italic text-[#ebdcb5]/70">
                            {m.structured.closingMessage}
                          </p>
                        )}
                      </div>
                    ) : (
                      <p className="message-content relative z-10 whitespace-pre-wrap">{extractText(m.text)}</p>
                    )}
                    </div>
                  </div>
                ))}

                {isChatLoading && (
                  <div className="mr-auto w-fit rounded-2xl rounded-bl-sm border border-gold/15 bg-stone-800 px-4 py-3 text-sm leading-relaxed animate-pulse">
                    <p className="text-gold">
                      KuralMind is reflecting…
                    </p>
                  </div>
                )}
              </div>

              <form onSubmit={handleFollowUp} className="flex flex-col gap-2 p-4" style={{ background: "linear-gradient(180deg, #15110a 0%, #0c0905 100%)", borderTop: "1px solid oklch(0.6 0.1 65 / 0.3)" }}>
                {speechPhase !== 'idle' && (
                  <SpeechTokens words={speechWords} phase={speechPhase} />
                )}
                <div className="flex items-center gap-3 w-full">
                  <div className="relative flex-1 rounded-sm p-[1.5px] border border-amber-600/35 bg-[#120e0a] overflow-hidden">
                    <div className="absolute h-2.5 w-2.5 rounded-full bg-amber-400 animate-revolve-border z-0 pointer-events-none" />
                    <div className="relative z-10 flex items-center w-full rounded-sm" style={{
                        background: "linear-gradient(180deg, #1f1911 0%, #100c07 100%)",
                        boxShadow: "inset 0 2px 10px rgba(0,0,0,0.9), inset 0 1px 0 rgba(212,175,55,0.12)",
                      }}>
                      <input
                        value={displayValue}
                        onChange={(e) => setFollowUp(e.target.value)}
                        disabled={isChatLoading}
                        placeholder="Ask the Kural to be simpler, deeper, or more personal…"
                        className="w-full bg-transparent px-4 py-3 text-sm disabled:opacity-60 focus:outline-none text-[#e6cf9c]"

                      style={{
                        fontFamily: "var(--font-serif)",
                        letterSpacing: "0.02em",
                      }}
                    />
                    {isSupported && (
                      <button
                        type="button"
                        onClick={toggleListening}
                        className={`group relative mx-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-full outline-none ${
                          isListening ? "mic-happy-pop" : "mic-floating"
                        }`}
                        title={isListening ? "Stop listening" : "Speak to the lamp"}
                      >
                        {/* Ripple effects when listening */}
                        {isListening && (
                          <>
                            <span className="absolute inset-0 rounded-full bg-flame/30 animate-[ping_2s_cubic-bezier(0,0,0.2,1)_infinite]" />
                            <span className="absolute inset-[-3px] rounded-full border border-flame/25 animate-[ping_2.5s_cubic-bezier(0,0,0.2,1)_infinite]" />
                          </>
                        )}
                        
                        <div className={`relative z-10 flex h-full w-full items-center justify-center rounded-full transition-all duration-300 ${
                          isListening
                            ? "bg-gradient-to-br from-[#4a1c0d] to-[#2a1309] shadow-[0_0_15px_rgba(224,98,54,0.6),inset_0_2px_4px_rgba(255,255,255,0.1)] border border-flame/80 scale-105"
                            : "bg-gradient-to-br from-[#2a170b] to-[#140a04] shadow-[0_4px_10px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(212,175,55,0.25)] border border-gold/40 group-hover:border-gold/80 group-hover:shadow-[0_0_15px_rgba(212,175,55,0.35)] group-hover:scale-105"
                        }`}>
                          {isListening ? (
                            <AudioLines className="h-4 w-4 text-flame animate-pulse" />
                          ) : (
                            <Mic className="h-[15px] w-[15px] text-gold/80 group-hover:text-gold drop-shadow-sm transition-colors" />
                          )}
                        </div>
                      </button>
                    )}
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={!followUp.trim() || isChatLoading}
                  className="btn-gold inline-flex items-center gap-2 rounded-sm px-5 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
                  style={{ letterSpacing: "0.1em", fontFamily: "var(--font-display)" }}
                >
                  <span>SEND</span><Send className="h-4 w-4" />
                </button>
              </div>
            </form>


            </div>
          </section>
        </>
      )}

      {/* Ancient Rectangular Palm Leaf (Empty_Palm_Leaves.png) Share Modal */}
      {isShareModalOpen && kural && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-3 sm:p-6 backdrop-blur-md animate-ink-reveal overflow-y-auto">
          <div className="relative w-full max-w-2xl flex flex-col items-center my-auto py-6">
            {/* Close Button */}
            <button
              onClick={() => setIsShareModalOpen(false)}
              className="absolute top-0 right-1 rounded-full border border-gold/40 bg-stone-900/90 p-2 text-gold transition hover:bg-gold/20 hover:text-amber-100 hover:scale-105 z-30 cursor-pointer"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>

            {/* The Authentic Palm Leaf Card using Empty_Palm_Leaves.png */}
            <div
              id="olai-chuvadi-card"
              className="relative w-full rounded-2xl overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.95),0_0_50px_rgba(212,175,55,0.35)] border border-amber-600/40 bg-stone-950 flex flex-col gap-0"
            >
              {/* 1. Top Header Box — Ancient Wooden Banner */}
              <div className="w-full border-b border-[#8b5a2b]/50 bg-[#241307] px-4 py-3.5 sm:px-8 sm:py-4 shadow-xl flex flex-col gap-1.5 shrink-0 z-10">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BrandLogo size={28} />
                    <span className="font-display text-xs sm:text-sm font-bold tracking-[0.15em] sm:tracking-[0.2em] text-[#fce8b3]">
                      KURALMIND AI • ஓலைச்சுவடி
                    </span>
                  </div>
                  <div className="font-display text-xs sm:text-sm font-bold tracking-[0.1em] text-[#ebd6a7] shrink-0">
                    KURAL № {kural.kuralNumber}
                  </div>
                </div>
                {(() => {
                  const athigaram = getAthigaramInfo(kural.kuralNumber, kural.chapter, kural.chapterEnglish);
                  return (
                    <div className="flex items-center justify-between text-[11px] sm:text-xs font-semibold text-gold border-t border-[#8b5a2b]/40 pt-1.5 gap-2">
                      <span className="font-tamil truncate">அதிகாரம்: {athigaram.tamilName}</span>
                      <span className="font-display uppercase tracking-wider shrink-0">CH. {athigaram.chapterNumber} • {athigaram.englishName}</span>
                    </div>
                  );
                })()}
              </div>

              {/* 2. THE AUTHENTIC PALM LEAF PLANK — KURAL ALONE ENCLOSED INSIDE THE LEAF */}
              <div
                className="w-full py-6 sm:py-10 px-4 sm:px-12 text-center flex flex-col items-center justify-center border-b border-[#8b5a2b]/40 shadow-inner overflow-hidden"
                style={{
                  backgroundImage: `url(${emptyPalmLeavesImg})`,
                  backgroundSize: "cover",
                  backgroundPosition: "center 37%",
                  minHeight: "150px",
                }}
              >
                {(() => {
                  const formatted = formatThirukkuralLines(kural.tamilLine1, kural.tamilLine2);

                  return (
                    <div className="w-full max-w-sm sm:max-w-md mx-auto flex flex-col items-center justify-center space-y-0.5 sm:space-y-1">
                      {/* First line: 4 words */}
                      <p
                        className="font-tamil whitespace-nowrap font-black tracking-normal text-[#1a0a01] drop-shadow-[0_1px_1px_rgba(255,248,220,0.95)] leading-snug"
                        style={{ fontSize: "clamp(9px, 2.35vw, 18px)" }}
                      >
                        {formatted.line1}
                      </p>
                      {/* Second line: 3 words */}
                      <p
                        className="font-tamil whitespace-nowrap font-black tracking-normal text-[#1a0a01] drop-shadow-[0_1px_1px_rgba(255,248,220,0.95)] leading-snug"
                        style={{ fontSize: "clamp(9px, 2.35vw, 18px)" }}
                      >
                        {formatted.line2}
                      </p>
                    </div>
                  );
                })()}
              </div>

              {/* 3. Meaning Section BELOW the Palm Leaf (Dedicated Parchment Box) */}
              <div className="w-full p-3.5 sm:p-6 bg-[#160b04] border-b border-[#8b5a2b]/40 text-center">
                <div className="mx-auto max-w-xl rounded-xl border border-[#8b5a2b]/50 bg-[#241307] p-3 sm:p-4 shadow-xl flex flex-col gap-2">
                  {kural.simpleMeaningTamil && (
                    <p className="font-tamil text-xs sm:text-sm font-semibold text-[#fef3c7] leading-relaxed">
                      <span className="text-gold font-bold mr-1">தமிழ் விளக்கம்:</span> {kural.simpleMeaningTamil}
                    </p>
                  )}
                  <p className="font-serif-alt text-xs sm:text-sm italic font-semibold text-[#fef3c7] leading-relaxed">
                    "{kural.simpleMeaning || kural.translation}"
                  </p>
                </div>
              </div>

              {/* 4. Bottom Action Bar */}
              <div className="w-full bg-[#100702] p-3 sm:p-4 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0 z-10">
                <a
                  href={typeof window !== "undefined" ? window.location.href : "/"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 w-full sm:w-auto text-[#fce8b3] text-[11px] sm:text-xs font-mono bg-[#1c0f06] border border-[#8b5a2b]/50 rounded-full px-3.5 py-1.5 shadow-md hover:border-gold hover:text-gold transition-colors cursor-pointer"
                  title="Touch to open & redirect to KuralMind AI"
                >
                  <span className="shrink-0 font-bold text-gold">🌿 Leaf Link</span>
                  <ExternalLink className="h-3.5 w-3.5 text-gold shrink-0 ml-1" />
                </a>

                <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2 w-full sm:w-auto">
                  <button
                    onClick={handleDownloadImage}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#8b5a2b] bg-[#3a200e] px-3.5 py-1.5 text-xs font-bold text-[#fef3c7] shadow-md transition hover:bg-[#4d2c14] hover:scale-105 cursor-pointer"
                    title="Download Leaf Card as PNG Image file"
                  >
                    <Download className="h-3.5 w-3.5 text-gold" />
                    <span>Save Image</span>
                  </button>

                  <button
                    onClick={copyVisitingCardContent}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#8b5a2b] bg-[#3a200e] px-3.5 py-1.5 text-xs font-bold text-[#fef3c7] shadow-md transition hover:bg-[#4d2c14] hover:scale-105 cursor-pointer"
                    title="Copy text & link to clipboard"
                  >
                    {isCardCopied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5 text-gold" />}
                    <span>{isCardCopied ? "Copied!" : "Copy Text"}</span>
                  </button>

                  <button
                    onClick={handleNativeShare}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-gold bg-gradient-to-r from-amber-500 to-gold px-3.5 py-1.5 text-xs font-bold text-[#1a0e06] shadow-[0_0_15px_rgba(212,175,55,0.4)] transition hover:brightness-110 hover:scale-105 cursor-pointer"
                    title="Share PNG image & link to apps"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                    <span>Share Leaf</span>
                  </button>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* Floating bottom scroll indicator for new users */}
      {showScrollCue && kural && !isLoading && (
        <div className="fixed bottom-6 left-1/2 z-40 -translate-x-1/2 animate-bounce">
          <button
            onClick={() => scrollToSection(reflectionRef)}
            className="group inline-flex items-center gap-2.5 rounded-full border border-gold/70 bg-[#140a04] px-6 py-3 font-display text-[11px] font-semibold uppercase tracking-[0.2em] text-[#fffbeb] shadow-[0_10px_35px_rgba(0,0,0,0.95),0_0_20px_rgba(212,175,55,0.35)] backdrop-blur-md transition-all hover:bg-[#281307] hover:border-gold hover:text-[#fde68a] hover:scale-105 cursor-pointer"
            title="Scroll down to read Modern Reflection and speak with the Kural"
          >
            <Flame className="h-4 w-4 text-flame animate-flame shrink-0" />
            <span className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">Scroll for Reflection & Lamp Chat</span>
            <ChevronDown className="h-4 w-4 text-gold transition-transform group-hover:translate-y-1 shrink-0" />
          </button>
        </div>
      )}

      {/* Friendly Animated Floating Chat Limit Reminder */}
      {isLimitDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center sm:items-end justify-center sm:pb-24 pointer-events-none bg-black/40 sm:bg-transparent backdrop-blur-[2px] sm:backdrop-blur-none transition-all duration-1000">
          <div className="bg-[#1a0f08]/95 backdrop-blur-md border border-gold/40 shadow-[0_0_40px_rgba(212,175,55,0.25)] rounded-3xl p-6 sm:p-8 max-w-[90%] sm:max-w-md w-full mx-auto transform transition-all duration-[1500ms] ease-out animate-in fade-in zoom-in-95 slide-in-from-bottom-24 pointer-events-auto flex flex-col items-center text-center relative overflow-hidden group">
            
            {/* Soft gold glow behind */}
            <div className="absolute inset-0 bg-gold/5 blur-3xl opacity-50 transition-opacity duration-1000 group-hover:opacity-100" />
            
            <div className="relative z-10 flex flex-col items-center gap-4 w-full">
              <div className="w-14 h-14 rounded-full bg-gold/10 flex items-center justify-center border border-gold/30 mb-1 shadow-[0_0_20px_rgba(212,175,55,0.2)] animate-[pulse_3s_ease-in-out_infinite]">
                <Flame className="w-7 h-7 text-gold animate-[pulse_2s_ease-in-out_infinite]" />
              </div>
              
              <h3 className="font-serif text-2xl sm:text-3xl text-gold font-bold tracking-wide drop-shadow-md">
                Your Lamp Needs Oil
              </h3>
              
              <p className="text-[#fef3c7]/90 text-sm sm:text-base font-medium leading-relaxed max-w-[280px]">
                The ancient wisdom pauses. To keep the lamp burning and chat endlessly, please sign in.
              </p>
              
              <div className="flex w-full gap-3 mt-5">
                <Link
                  to="/signin"
                  className="flex-1 bg-transparent border border-gold/50 text-gold hover:bg-gold/15 hover:border-gold py-3 rounded-full font-display font-semibold uppercase tracking-widest text-[11px] sm:text-xs transition-all duration-300 shadow-sm flex justify-center items-center"
                  onClick={() => setIsLimitDialogOpen(false)}
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="flex-1 bg-gradient-to-r from-amber-600 to-gold text-[#1a0f08] hover:brightness-110 py-3 rounded-full font-display font-bold uppercase tracking-widest text-[11px] sm:text-xs shadow-[0_0_20px_rgba(212,175,55,0.4)] transition-all duration-300 hover:scale-105 flex justify-center items-center"
                  onClick={() => setIsLimitDialogOpen(false)}
                >
                  Sign Up
                </Link>
              </div>

              <button 
                onClick={() => setIsLimitDialogOpen(false)}
                className="mt-3 text-[#fef3c7]/40 hover:text-gold/80 text-[10px] uppercase tracking-[0.2em] font-semibold transition-colors duration-300 cursor-pointer"
              >
                Maybe Later
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
