import { Kural } from "./mock-kurals";
import { authHeaders } from "./auth";

const API_BASE_URL = import.meta.env.VITE_API_URL || "https://kural-backend-56ij.onrender.com/api";
const CHAT_API_URL = `${API_BASE_URL}/chat`;
const inFlightWisdomRequests = new Map<string, Promise<ChatResponse>>();
const inFlightChatRequests = new Map<string, Promise<string | ChatStructuredResponse>>();

export function fetchWisdomForQuery(
  query: string,
  lang: string = "English",
  kuralNumber?: number,
): Promise<ChatResponse> {
  const normalizedQuery = query.trim();
  const key = `${normalizedQuery}\u0000${lang}\u0000${kuralNumber ?? ""}`;
  const existingRequest = inFlightWisdomRequests.get(key);

  if (existingRequest) {
    return existingRequest;
  }

  const url = new URL(`${API_BASE_URL}/wisdom`);
  url.searchParams.set("q", normalizedQuery);
  url.searchParams.set("lang", lang);
  if (kuralNumber != null) url.searchParams.set("kuralNumber", String(kuralNumber));

  const request = fetch(url.toString(), { headers: authHeaders() })
    .then(async (response) => {
      if (!response.ok) {
        throw new Error(`Backend error: ${response.status}`);
      }

      const data = await response.json();

      // Normalise the aiResponse field — the backend sometimes returns the
      // reflection text under a generic "response" (or "text" / "reply")
      // key instead of the expected "aiResponse" key.  Extract the text and
      // map it to the correct field so the UI never renders raw JSON.
      if (data && typeof data === "object" && data.aiResponse == null) {
        const fallback: string | undefined =
          data.response != null
            ? String(data.response)
            : data.text != null
              ? String(data.text)
              : data.reply != null
                ? String(data.reply)
                : data.answer != null
                  ? String(data.answer)
                  : undefined;

        if (fallback != null) {
          data.aiResponse = fallback;
        }
      }

      return data as ChatResponse;
    })
    .finally(() => inFlightWisdomRequests.delete(key));

  inFlightWisdomRequests.set(key, request);
  return request;
}

export interface ChatResponse {
  kuralNumber: number;
  chapter: string;
  chapterEnglish: string;
  tamilLine1: string;
  tamilLine2: string;
  translation: string;
  explanation: string;
  simpleMeaning?: string;
  simpleMeaningTamil?: string;
  aiResponse: string;
}

export type ChatStructuredResponse = {
  selectedKuralNumber: number;
  selectedKuralReason: string;
  ancientWisdom: string;
  modernInterpretation: string;
  todayAction: string;
  reflectionQuestion: string;
  closingMessage: string;
};

export type ChatHistoryMessage = { role: "user" | "assistant"; content: string };

export function sendChatMessage(
  message: string,
  lang: string = "English",
  kuralNumber?: number,
  history: ChatHistoryMessage[] = [],
): Promise<string | ChatStructuredResponse> {
  const payload = { message, lang, kuralNumber, history };
  // Dedup key intentionally excludes history — two calls with the same message
  // text but different conversation history are distinct requests and must not
  // be collapsed into one.
  const key = `${message}\u0000${lang}\u0000${kuralNumber ?? ""}`;
  const existingRequest = inFlightChatRequests.get(key);

  if (existingRequest) {
    return existingRequest;
  }

  const request = fetch(CHAT_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json", ...authHeaders(),
    },
    body: JSON.stringify(payload),
  })
    .then(async (response) => {
      if (!response.ok) {
        throw new Error(`Backend error: ${response.status}`);
      }

      const data = await response.json();

      if (data && data.selectedKuralNumber && data.modernInterpretation) {
        return data as ChatStructuredResponse;
      }

      // Helper: strip any trailing JSON block the LLM appended after the message text.
      // e.g. "Here is the answer.\n\n{\"response\":\"...\",\"intent\":\"...\"}" → "Here is the answer."
      function stripTrailingJson(s: string): string {
        const lastBrace = s.lastIndexOf("{");
        if (lastBrace <= 0) return s;
        const before = s.slice(0, lastBrace).trimEnd();
        try {
          JSON.parse(s.slice(lastBrace));
          return before.length > 0 ? before : s;
        } catch {
          return s;
        }
      }

      // Use != null so that an empty string "" doesn't fall through to the
      // "Unrecognized response format" error — empty string is a valid (if
      // unhelpful) response from the backend and should be surfaced as-is.
      let rawText: string | undefined =
        typeof data === "string"
          ? data
          : data.response != null
            ? String(data.response)
            : data.text != null
              ? String(data.text)
              : data.reply != null
                ? String(data.reply)
                : data.answer != null
                  ? String(data.answer)
                  : undefined;

      // If the extracted text is itself a JSON object (e.g. the backend wrapped
      // the reply as a raw JSON string), unwrap it to get just the message text.
      if (rawText != null) {
        const trimmedRaw = rawText.trim();

        // Case 1: the entire extracted text is a JSON object — unwrap it
        if (trimmedRaw.startsWith("{")) {
          try {
            const inner = JSON.parse(trimmedRaw);
            const innerText =
              inner.response ?? inner.text ?? inner.reply ?? inner.answer ?? inner.aiResponse;
            if (typeof innerText === "string" && innerText.trim().length > 0) {
              rawText = innerText.trim();
            }
          } catch {
            // Not valid JSON — use rawText as-is
          }
        }

        // Case 2: the LLM appended a JSON block after the message text — strip it
        rawText = stripTrailingJson(rawText.trim());
      }

      if (rawText != null && rawText.trim().length > 0) {
        return rawText;
      }

      // Backend responded but with no usable text field — throw so the caller
      // shows the proper error state rather than a silent empty bubble.
      throw new Error("Empty response from backend");
    })
    .finally(() => inFlightChatRequests.delete(key));

  inFlightChatRequests.set(key, request);
  return request;
}

export async function transcribeAudio(audioBlob: Blob, lang: string = "English"): Promise<string> {
  const formData = new FormData();
  const fileExt = audioBlob.type.includes("mp4") ? "m4a" : "webm";
  formData.append("file", audioBlob, `speech.${fileExt}`);
  formData.append("lang", lang);

  const response = await fetch(`${API_BASE_URL}/speech/transcribe`, {
    method: "POST",
    headers: authHeaders(),
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`Speech transcription failed with status ${response.status}`);
  }

  const data = await response.json();
  if (data.error) {
    throw new Error(data.error);
  }

  return data.transcript ?? "";
}

export type ConversationSummary = {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
};

export type ConversationDetails = {
  id: string;
  title: string;
  createdAt: string;
  messages: Array<{
    id: string;
    role: "USER" | "ASSISTANT";
    content: string;
    createdAt: string;
  }>;
};

export async function fetchUserConversations(): Promise<ConversationSummary[]> {
  const response = await fetch(`${API_BASE_URL}/conversations`, {
    headers: authHeaders(),
  });
  if (!response.ok) return [];
  return (await response.json()) as ConversationSummary[];
}

export async function fetchConversationById(id: string): Promise<ConversationDetails | null> {
  const response = await fetch(`${API_BASE_URL}/conversations/${id}`, {
    headers: authHeaders(),
  });
  if (!response.ok) return null;
  return (await response.json()) as ConversationDetails;
}

export async function deleteConversation(id: string): Promise<boolean> {
  const response = await fetch(`${API_BASE_URL}/conversations/${id}`, {
    method: "DELETE",
    headers: authHeaders(),
  });
  return response.ok;
}
