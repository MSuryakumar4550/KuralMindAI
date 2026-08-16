import { useState, useEffect, useCallback, useRef } from "react";
import { createPortal } from "react-dom";
import { X, History, Trash2, ChevronRight, Search, BookOpen, Clock, RefreshCw } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { fetchUserConversations, deleteConversation, type ConversationSummary } from "@/lib/api";

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectConversation?: (conversationId: string, title: string) => void;
}

export function HistoryDrawer({ isOpen, onClose, onSelectConversation }: HistoryDrawerProps) {
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const loadHistory = useCallback(async () => {
    setIsLoading(true);
    try {
      // 1. Fetch from backend API
      const remoteList = await fetchUserConversations();
      
      // 2. Check local session storage for guest / current session query fallback
      let combinedList: ConversationSummary[] = [...remoteList];

      try {
        const rawLocal = window.sessionStorage.getItem("kuralmind:wisdom-conversation");
        if (rawLocal) {
          const parsed = JSON.parse(rawLocal);
          if (parsed && parsed.query && typeof parsed.query === "string") {
            const localId = `local-${parsed.query.slice(0, 15)}`;
            // Check if already in list
            if (!combinedList.some((c) => c.title.toLowerCase() === parsed.query.toLowerCase())) {
              combinedList.unshift({
                id: localId,
                title: parsed.query,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
              });
            }
          }
        }
      } catch {
        // ignore storage errors
      }

      setConversations(combinedList);
    } catch {
      // ignore
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      loadHistory();
      // Auto focus search input when drawer opens
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [isOpen, loadHistory]);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      if (!id.startsWith("local-")) {
        await deleteConversation(id);
      } else {
        window.sessionStorage.removeItem("kuralmind:wisdom-conversation");
      }
      setConversations((prev) => prev.filter((c) => c.id !== id));
    } catch {
      // ignore
    }
  };

  const handleSelect = (conv: ConversationSummary) => {
    onClose();
    if (onSelectConversation) {
      onSelectConversation(conv.id, conv.title);
    } else {
      navigate({
        to: "/wisdom",
        search: { q: conv.title, lang: "English" },
      });
    }
  };

  if (!isOpen || typeof window === "undefined") return null;

  const filtered = conversations.filter((c) =>
    c.title.toLowerCase().includes(searchTerm.toLowerCase().trim())
  );

  const drawerContent = (
    <div
      className="fixed inset-0 z-[100] flex justify-end bg-black/85 backdrop-blur-md animate-ink-reveal h-screen w-screen overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Wisdom History Drawer"
    >
      {/* Click outside backdrop to close */}
      <div
        className="absolute inset-0 bg-transparent"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-gold/30 bg-stone-950/95 p-6 text-amber-100 shadow-[0_0_60px_rgba(0,0,0,0.95)] overflow-hidden">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-gold/20 pb-4 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-full border border-gold/30 bg-stone-900 text-gold shadow-sm">
              <History className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-sm font-bold tracking-[0.2em] text-gold uppercase">
                Wisdom History
              </h2>
              <p className="text-[11px] text-amber-200/60 font-serif">
                Your preserved reflections with Thirukkural
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={loadHistory}
              className="rounded-full border border-gold/30 p-2 text-gold/80 hover:bg-gold/10 hover:text-gold transition cursor-pointer"
              title="Refresh history"
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
            </button>
            <button
              onClick={onClose}
              className="rounded-full border border-gold/30 p-2 text-gold/80 hover:bg-gold/10 hover:text-gold transition cursor-pointer"
              aria-label="Close drawer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="my-4 relative shrink-0">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gold/70 pointer-events-none" />
          <input
            ref={inputRef}
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search past wisdom..."
            className="w-full rounded-xl border border-gold/30 bg-stone-900/90 py-2.5 pl-10 pr-9 text-xs text-amber-100 placeholder-amber-200/40 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold transition shadow-inner"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gold/50 hover:text-gold transition p-0.5 cursor-pointer"
              title="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* History List */}
        <div className="flex-1 min-h-0 overflow-y-auto space-y-2.5 pr-1.5 scrollbar-thin">
          {isLoading && conversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-amber-200/50">
              <RefreshCw className="h-6 w-6 animate-spin text-gold mb-2" />
              <p className="font-serif text-xs">Retrieving your ancient history...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center text-amber-200/50">
              <BookOpen className="h-8 w-8 text-gold/40 mb-3" />
              <p className="font-display text-xs font-semibold uppercase tracking-wider text-gold/70">
                No Preserved History Found
              </p>
              <p className="font-serif text-xs mt-1.5 max-w-xs leading-relaxed">
                {searchTerm
                  ? `No preserved wisdom matching "${searchTerm}".`
                  : "Ask the Lamp your first question to preserve your reflections in the database."}
              </p>
            </div>
          ) : (
            filtered.map((item) => (
              <div
                key={item.id}
                onClick={() => handleSelect(item)}
                className="group relative flex flex-col gap-1 rounded-xl border border-gold/20 bg-stone-900/80 p-3.5 transition hover:border-gold/60 hover:bg-stone-900 cursor-pointer shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-serif text-xs sm:text-sm font-medium text-amber-100/90 group-hover:text-gold line-clamp-2 leading-snug">
                    {item.title}
                  </span>
                  <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition shrink-0">
                    <button
                      onClick={(e) => handleDelete(item.id, e)}
                      className="p-1 rounded-lg text-red-400/60 hover:text-red-400 hover:bg-red-950/60 transition cursor-pointer"
                      title="Delete conversation"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                    <ChevronRight className="h-4 w-4 text-gold/70 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>

                <div className="flex items-center gap-2 text-[10px] text-amber-200/50 font-mono mt-1">
                  <Clock className="h-3 w-3 text-gold/60 shrink-0" />
                  <span>
                    {item.createdAt
                      ? new Date(item.createdAt).toLocaleDateString(undefined, {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "Recent reflection"}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gold/20 pt-4 text-center shrink-0">
          <p className="font-serif text-[11px] text-amber-200/40">
            Stored securely in your KuralMind AI database.
          </p>
        </div>
      </div>
    </div>
  );

  return createPortal(drawerContent, document.body);
}
