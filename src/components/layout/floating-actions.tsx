"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Mail, Phone, Plus, RotateCcw, Send, Sparkles, UserRound, X } from "lucide-react";
import { WhatsAppIcon } from "@/components/layout/whatsapp-icon";
import { GlassTooltip } from "@/components/glass/glass-tooltip";
import { GlassModal } from "@/components/glass/glass-modal";
import { siteConfig } from "@/config/site";
import { DEFAULT_SETTINGS } from "@/config/site";
import type { SiteSettings } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * Floating contact actions (WhatsApp + Call with VERIFIED numbers) and the
 * Luna AI assistant (Phase 3).
 *
 * The assistant panel talks to /api/ai/session + /api/ai/chat (SSE
 * streaming) and /api/ai/handoff. It is honest about availability: when
 * the server reports the assistant unconfigured/disabled, the panel shows
 * direct human channels instead of a fake chat. Conversation history
 * resumes from the server (visitor id persisted in localStorage).
 */

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  error?: boolean;
}

type Availability = "loading" | "ready" | "unavailable";

const VISITOR_KEY = "luna-ai-visitor-id";
const WELCOME_FALLBACK = siteConfig.aiAssistant.note;
const QUICK_PROMPTS = ["What services do you offer?", "Show me recent work", "I'd like to start a project"];

function getOrCreateVisitorId(): string {
  try {
    const existing = window.localStorage.getItem(VISITOR_KEY);
    if (existing && existing.length >= 8) return existing;
    const created = `luna-${window.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`}`;
    window.localStorage.setItem(VISITOR_KEY, created);
    return created;
  } catch {
    return `luna-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

let messageSeq = 0;
function nextMessageId(): string {
  messageSeq += 1;
  return `m-${messageSeq}-${Date.now()}`;
}

export function FloatingActions({ settings = DEFAULT_SETTINGS }: { settings?: SiteSettings }) {
  const [aiOpen, setAiOpen] = useState(false);
  const [visible, setVisible] = useState(false);
  const [availability, setAvailability] = useState<Availability>("loading");
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: "welcome", role: "assistant", content: WELCOME_FALLBACK },
  ]);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [pendingNewSession, setPendingNewSession] = useState(false);
  const [lastFailed, setLastFailed] = useState<{ text: string; retryable: boolean } | null>(null);
  const [showHandoff, setShowHandoff] = useState(false);
  const [handoffName, setHandoffName] = useState("");
  const [handoffContact, setHandoffContact] = useState("");
  const [handoffMessage, setHandoffMessage] = useState("");
  const [handoffWebsite, setHandoffWebsite] = useState(""); // honeypot — must stay empty
  const [handoffError, setHandoffError] = useState<string | null>(null);
  const [handoffBusy, setHandoffBusy] = useState(false);

  const visitorIdRef = useRef<string>("");
  const inputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 600);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setAiOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const loadSession = useCallback(async (visitorId: string) => {
    setAvailability("loading");
    try {
      const res = await fetch(`/api/ai/session?visitorId=${encodeURIComponent(visitorId)}`, { cache: "no-store" });
      const data = (await res.json().catch(() => null)) as {
        enabled?: boolean;
        sessionId?: string;
        welcome?: string;
        messages?: Array<{ role: "user" | "assistant"; content: string }>;
      } | null;
      if (!res.ok || !data?.enabled) {
        setAvailability("unavailable");
        return;
      }
      setSessionId(data.sessionId ?? null);
      const history = (data.messages ?? []).filter((m) => m.content?.trim());
      if (history.length) {
        setMessages(history.map((m) => ({ id: nextMessageId(), role: m.role, content: m.content })));
      } else if (data.welcome) {
        setMessages([{ id: "welcome", role: "assistant", content: data.welcome }]);
      }
      setAvailability("ready");
    } catch {
      setAvailability("unavailable");
    }
  }, []);

  useEffect(() => {
    const visitorId = getOrCreateVisitorId();
    visitorIdRef.current = visitorId;
    void loadSession(visitorId);
  }, [loadSession]);

  useEffect(() => {
    if (!aiOpen) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    messagesEndRef.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "nearest" });
    if (window.matchMedia("(pointer: fine)").matches) {
      const t = setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 250);
      return () => clearTimeout(t);
    }
  }, [aiOpen, messages, sending]);

  const appendAssistant = useCallback((content: string, error = false) => {
    setMessages((prev) => [...prev, { id: nextMessageId(), role: "assistant", content, error }]);
  }, []);

  const sendMessage = useCallback(
    async (rawText: string, opts?: { retry?: boolean }) => {
      const text = rawText.trim();
      if (!text || sending || availability !== "ready") return;
      const visitorId = visitorIdRef.current || getOrCreateVisitorId();
      visitorIdRef.current = visitorId;

      if (opts?.retry) {
        setMessages((prev) => {
          const copy = [...prev];
          const last = copy[copy.length - 1];
          if (last?.role === "assistant" && last.error) copy.pop();
          return copy;
        });
      } else {
        setMessages((prev) => [...prev, { id: nextMessageId(), role: "user", content: text }]);
        setDraft("");
      }
      setLastFailed(null);
      setSending(true);
      const placeholderId = nextMessageId();
      setMessages((prev) => [...prev, { id: placeholderId, role: "assistant", content: "" }]);
      let streamed = "";

      const failWith = (message: string, retryable: boolean) => {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === placeholderId
              ? { ...m, content: streamed ? `${streamed}\n\n${message}` : message, error: true }
              : m,
          ),
        );
        setLastFailed(retryable ? { text, retryable } : null);
      };

      try {
        const res = await fetch("/api/ai/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            visitorId,
            sessionId: pendingNewSession ? undefined : sessionId ?? undefined,
            message: text,
            newSession: pendingNewSession,
          }),
        });

        const contentType = res.headers.get("content-type") ?? "";
        if (!res.ok || contentType.includes("application/json")) {
          const data = (await res.json().catch(() => null)) as { error?: string; code?: string } | null;
          const retryable = data?.code === "rate_limited" || data?.code === "temporarily_unavailable";
          failWith(
            data?.error ?? "Luna AI is unavailable right now. You can retry, or reach the studio on WhatsApp, phone or email.",
            retryable,
          );
          return;
        }
        if (!res.body) throw new Error("empty_response");

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const chunks = buffer.split("\n\n");
          buffer = chunks.pop() ?? "";
          for (const chunk of chunks) {
            const line = chunk.split("\n").find((l) => l.startsWith("data:"));
            if (!line) continue;
            let event: { type?: string; text?: string; error?: string; retryable?: boolean; sessionId?: string };
            try {
              event = JSON.parse(line.slice(5).trim()) as typeof event;
            } catch {
              continue;
            }
            if (event.type === "delta" && event.text) {
              streamed += event.text;
              const snapshot = streamed;
              setMessages((prev) => prev.map((m) => (m.id === placeholderId ? { ...m, content: snapshot } : m)));
            } else if (event.type === "done") {
              if (event.sessionId) setSessionId(event.sessionId);
              setPendingNewSession(false);
            } else if (event.type === "error") {
              failWith(event.error ?? "Luna AI hit a problem completing that reply.", event.retryable !== false);
              setSending(false);
              return;
            }
          }
        }
        if (!streamed.trim()) {
          failWith("Luna AI didn't return a reply. You can retry, or reach the studio directly.", true);
        }
      } catch {
        failWith("Luna AI couldn't be reached. Please retry, or reach the studio on WhatsApp, phone or email.", true);
      } finally {
        setSending(false);
      }
    },
    [availability, pendingNewSession, sessionId, sending],
  );

  const startNewConversation = () => {
    if (sending) return;
    setSessionId(null);
    setPendingNewSession(true);
    setLastFailed(null);
    setShowHandoff(false);
    setMessages([{ id: nextMessageId(), role: "assistant", content: WELCOME_FALLBACK }]);
  };

  const submitHandoff = async (e: FormEvent) => {
    e.preventDefault();
    if (handoffBusy) return;
    setHandoffError(null);
    setHandoffBusy(true);
    try {
      const res = await fetch("/api/ai/handoff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visitorId: visitorIdRef.current || getOrCreateVisitorId(),
          sessionId: sessionId ?? undefined,
          name: handoffName.trim(),
          contact: handoffContact.trim(),
          message: handoffMessage.trim(),
          website: handoffWebsite,
        }),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string; reference?: string } | null;
      if (!res.ok || !data?.ok) {
        setHandoffError(data?.error ?? "We couldn't save your callback request just now. Please reach us on WhatsApp, phone or email.");
        return;
      }
      appendAssistant(
        `Done — I've asked a human from the studio to reach out${data.reference ? ` (reference ${data.reference})` : ""}. You can also message us any time on WhatsApp.`,
      );
      setShowHandoff(false);
      setHandoffName("");
      setHandoffContact("");
      setHandoffMessage("");
    } catch {
      setHandoffError("We couldn't save your callback request just now. Please reach us on WhatsApp, phone or email.");
    } finally {
      setHandoffBusy(false);
    }
  };

  const onSubmitChat = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(draft);
  };

  const actions = [
    {
      id: "whatsapp",
      label: "Chat on WhatsApp",
      href: settings.whatsapp,
      external: true,
      icon: <WhatsAppIcon className="h-6 w-6 text-[#4ce080]" />,
      hover: "hover:border-[#25d366]/60 shadow-[0_0_22px_rgba(37,211,102,0.35)]",
    },
    {
      id: "call",
      label: `Call ${settings.phoneDisplay}`,
      href: `tel:${settings.phoneTel}`,
      external: false,
      icon: <Phone className="h-5 w-5 text-gold-pale" aria-hidden />,
      hover: "hover:border-gold-pale/60",
    },
  ] as const;

  const statusLine =
    availability === "loading"
      ? "Connecting…"
      : availability === "unavailable"
        ? "Unavailable right now"
        : sending
          ? "Luna is thinking…"
          : "Online · answers from published studio content";

  const showQuickPrompts = availability === "ready" && messages.length <= 1 && !sending;

  return (
    <div
      className={cn(
        "fixed right-3 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-50 flex flex-col items-end gap-2.5 transition-all duration-700 sm:right-5 sm:bottom-6",
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0",
      )}
    >
      <GlassModal open={aiOpen} onClose={() => setAiOpen(false)} title={siteConfig.aiAssistant.label} anchored className="mesh-dark">
        <div aria-hidden className="pointer-events-none absolute -top-16 -right-16 h-44 w-44 rounded-full bg-royal/35 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-bright/60 to-transparent" />

        <div className="relative flex items-center gap-3 border-b border-line-light px-5 py-4 pr-14">
          <span className="glass-iridescent flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-gold-pale shadow-glass-dark" aria-hidden>
            <Sparkles className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-[15px] font-extrabold tracking-[-0.01em]">{siteConfig.aiAssistant.label}</p>
            <p className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] text-ivory/60 uppercase" aria-live="polite">
              <span className="truncate">{statusLine}</span>
              {sending && (
                <span className="inline-flex shrink-0 gap-1" aria-hidden>
                  <span className="typing-dot h-1 w-1 rounded-full bg-gold-pale" />
                  <span className="typing-dot h-1 w-1 rounded-full bg-gold-pale [animation-delay:0.2s]" />
                  <span className="typing-dot h-1 w-1 rounded-full bg-gold-pale [animation-delay:0.4s]" />
                </span>
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={startNewConversation}
            disabled={sending}
            aria-label="Start a new conversation"
            title="New conversation"
            className="glass-dark inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ivory/80 transition-colors hover:border-gold-pale/60 hover:text-white disabled:opacity-50"
          >
            <Plus className="h-4 w-4" aria-hidden />
          </button>
        </div>

        <div
          className="h-64 space-y-3 overflow-y-auto px-5 py-5 sm:h-72"
          role="log"
          aria-label="Conversation with Luna AI"
          aria-live="polite"
        >
          {messages.map((m) =>
            m.role === "user" ? (
              <div key={m.id} className="flex justify-end">
                <p className="max-w-[88%] rounded-2xl rounded-br-md bg-gradient-to-br from-gold-bright to-[#8a5f14] px-4 py-3 text-[14px] leading-relaxed font-medium whitespace-pre-wrap break-words text-[#241a05] shadow-[inset_0_1px_0_rgba(255,255,255,0.5)]">
                  {m.content}
                </p>
              </div>
            ) : (
              <div key={m.id} className={cn("glass-liquid max-w-[92%] rounded-2xl rounded-bl-md p-4", m.error && "border-crimson/50")}>
                {m.content ? (
                  <p className="text-[14px] leading-relaxed whitespace-pre-wrap break-words text-ivory/95">{m.content}</p>
                ) : (
                  <p className="flex items-center gap-1.5 text-ivory/70" aria-label="Luna is typing">
                    <span className="typing-dot h-1.5 w-1.5 rounded-full bg-gold-pale" />
                    <span className="typing-dot h-1.5 w-1.5 rounded-full bg-gold-pale [animation-delay:0.2s]" />
                    <span className="typing-dot h-1.5 w-1.5 rounded-full bg-gold-pale [animation-delay:0.4s]" />
                  </p>
                )}
              </div>
            ),
          )}

          {availability === "unavailable" && (
            <div className="glass-liquid max-w-[92%] rounded-2xl rounded-bl-md p-4">
              <p className="text-[14px] leading-relaxed text-ivory/90">
                Luna AI is not available right now, so I cannot chat here — but a human is one tap away:
              </p>
              <div className="mt-3">
                <HumanLinks settings={settings} />
              </div>
              <button
                type="button"
                onClick={() => void loadSession(visitorIdRef.current || getOrCreateVisitorId())}
                className="mt-4 inline-flex items-center gap-2 rounded-full border border-gold-pale/40 px-4 py-2 font-mono text-[10px] font-medium tracking-[0.14em] text-gold-pale uppercase transition-colors hover:border-gold-pale"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden /> Try again
              </button>
            </div>
          )}
          <div ref={messagesEndRef} aria-hidden />
        </div>

        {showQuickPrompts && (
          <div className="relative flex flex-wrap gap-2 px-5 pb-3" aria-label="Suggested questions">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => void sendMessage(q)}
                className="glass-liquid rounded-full px-3.5 py-2 font-mono text-[10px] tracking-[0.1em] text-ivory/85 uppercase transition-colors hover:border-gold-pale/60 hover:text-white"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        {lastFailed && !sending && availability === "ready" && (
          <div className="relative px-5 pb-3">
            <button
              type="button"
              onClick={() => void sendMessage(lastFailed.text, { retry: true })}
              className="inline-flex items-center gap-2 rounded-full border border-gold-pale/40 px-4 py-2 font-mono text-[10px] font-medium tracking-[0.14em] text-gold-pale uppercase transition-colors hover:border-gold-pale"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden /> Retry last message
            </button>
          </div>
        )}

        {showHandoff ? (
          <form onSubmit={submitHandoff} className="relative border-t border-line-light px-5 py-4" aria-label="Request a human callback">
            <p className="mb-3 font-mono text-[10px] tracking-[0.18em] text-ivory/60 uppercase">Talk to a human</p>
            <div className="grid gap-2.5">
              <label className="sr-only" htmlFor="luna-handoff-name">Your name</label>
              <input
                id="luna-handoff-name"
                value={handoffName}
                onChange={(e) => setHandoffName(e.target.value)}
                required
                minLength={2}
                maxLength={120}
                placeholder="Your name"
                autoComplete="name"
                className="glass-dark h-11 w-full rounded-xl px-4 text-sm text-ivory placeholder:text-ivory/45 focus:border-gold-pale/60 focus:outline-none"
              />
              <label className="sr-only" htmlFor="luna-handoff-contact">Phone, WhatsApp or email</label>
              <input
                id="luna-handoff-contact"
                value={handoffContact}
                onChange={(e) => setHandoffContact(e.target.value)}
                required
                minLength={3}
                maxLength={200}
                placeholder="Phone, WhatsApp or email"
                autoComplete="tel"
                className="glass-dark h-11 w-full rounded-xl px-4 text-sm text-ivory placeholder:text-ivory/45 focus:border-gold-pale/60 focus:outline-none"
              />
              <label className="sr-only" htmlFor="luna-handoff-message">Anything we should know (optional)</label>
              <textarea
                id="luna-handoff-message"
                value={handoffMessage}
                onChange={(e) => setHandoffMessage(e.target.value)}
                maxLength={2000}
                rows={2}
                placeholder="Anything we should know (optional)"
                className="glass-dark w-full resize-none rounded-xl px-4 py-2.5 text-sm text-ivory placeholder:text-ivory/45 focus:border-gold-pale/60 focus:outline-none"
              />
              {/* Honeypot: real visitors never see or fill this. */}
              <input
                type="text"
                name="website"
                value={handoffWebsite}
                onChange={(e) => setHandoffWebsite(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="absolute -left-[9999px] h-0 w-0 opacity-0"
              />
            </div>
            {handoffError && (
              <p role="alert" className="mt-3 text-[13px] leading-relaxed text-[#ffb3c2]">
                {handoffError}
              </p>
            )}
            <div className="mt-3.5 flex gap-2">
              <button
                type="submit"
                disabled={handoffBusy}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-gradient-to-br from-gold-bright to-[#8a5f14] px-5 font-mono text-[11px] font-bold tracking-[0.12em] text-[#241a05] uppercase shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] transition-opacity disabled:opacity-60"
              >
                {handoffBusy ? "Sending…" : "Request callback"}
              </button>
              <button
                type="button"
                onClick={() => { setShowHandoff(false); setHandoffError(null); }}
                className="inline-flex h-10 items-center justify-center rounded-full border border-ivory/25 px-5 font-mono text-[11px] tracking-[0.12em] text-ivory/85 uppercase transition-colors hover:border-ivory/60"
              >
                Back
              </button>
            </div>
          </form>
        ) : (
          <div className="relative border-t border-line-light px-4 py-4">
            <form onSubmit={onSubmitChat} className="glass-dark flex items-center gap-2 rounded-full p-1.5 pl-5">
              <label htmlFor="luna-ai-input" className="sr-only">Ask Luna AI</label>
              <input
                ref={inputRef}
                id="luna-ai-input"
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                disabled={availability !== "ready" || sending}
                maxLength={2000}
                placeholder={availability === "ready" ? "Ask Luna…" : "Luna AI unavailable right now"}
                autoComplete="off"
                className="w-full bg-transparent text-sm text-ivory placeholder:text-ivory/45 focus:outline-none disabled:cursor-not-allowed"
              />
              <button
                type="submit"
                disabled={availability !== "ready" || sending || !draft.trim()}
                aria-label={sending ? "Sending…" : "Send message"}
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-gold-bright to-[#8a5f14] text-[#241a05] shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] transition-opacity disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send className="h-4 w-4" aria-hidden />
              </button>
            </form>
            <div className="mt-3 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => { setShowHandoff(true); setHandoffError(null); }}
                className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] text-ivory/70 uppercase transition-colors hover:text-gold-pale"
              >
                <UserRound className="h-3.5 w-3.5" aria-hidden /> Talk to a human
              </button>
              <span className="font-mono text-[9px] tracking-[0.22em] text-ivory/40 uppercase">Luna AI</span>
            </div>
            <div className="mt-3 border-t border-line-light pt-3">
              <HumanLinks settings={settings} compact />
            </div>
          </div>
        )}
      </GlassModal>

      {actions.map((action) => (
        <GlassTooltip key={action.id} label={action.label} side="left">
          <a
            href={action.href}
            {...(action.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            aria-label={action.label}
            className={cn(
              "glass-liquid group relative flex h-12 w-12 items-center justify-center rounded-full text-ivory shadow-glass-dark transition-all duration-300 hover:-translate-y-0.5 sm:h-13 sm:w-13",
              action.hover,
            )}
          >
            {action.icon}
          </a>
        </GlassTooltip>
      ))}

      <GlassTooltip label="Talk to our AI Assistant — Luna AI (press to chat)" side="left">
        <button
          type="button"
          onClick={() => setAiOpen((v) => !v)}
          aria-expanded={aiOpen}
          aria-label={aiOpen ? "Close Luna AI assistant" : "Luna AI — talk to our AI assistant"}
          className={cn(
            "group relative flex h-13 w-13 items-center justify-center rounded-full shadow-glass-dark transition-all duration-300 hover:-translate-y-0.5 sm:h-14 sm:w-14",
            aiOpen
              ? "bg-gradient-to-br from-gold-bright to-[#8a5f14] text-[#241a05]"
              : "glass-iridescent text-gold-pale hover:border-gold-pale/60",
          )}
        >
          <span aria-hidden className="absolute inset-0 overflow-hidden rounded-full">
            <span className="animate-spin-slow absolute -inset-[40%] bg-[conic-gradient(from_0deg,transparent_0deg,rgba(255,255,255,0.35)_60deg,transparent_130deg,rgba(212,175,55,0.3)_220deg,transparent_300deg)]" />
          </span>
          {aiOpen ? <X className="relative h-5.5 w-5.5" aria-hidden /> : <Sparkles className="relative h-5.5 w-5.5" aria-hidden />}
          {!aiOpen && availability === "ready" && (
            <span className="absolute -top-0.5 -right-0.5 flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold-bright opacity-70" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-gold-bright" />
            </span>
          )}
        </button>
      </GlassTooltip>
    </div>
  );
}

function HumanLinks({ settings, compact = false }: { settings: SiteSettings; compact?: boolean }) {
  const linkClass = compact
    ? "inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.12em] text-ivory/65 uppercase transition-colors hover:text-white"
    : "glass-liquid inline-flex items-center gap-2 rounded-full px-4 py-2.5 font-mono text-[11px] font-medium tracking-[0.12em] text-ivory uppercase transition-all duration-300 hover:border-[#25d366]/60";
  return (
    <div className={compact ? "flex flex-wrap items-center gap-x-4 gap-y-2" : "flex flex-wrap gap-2"} aria-label="Contact a human">
      <a href={settings.whatsapp} target="_blank" rel="noopener noreferrer" className={linkClass}>
        <WhatsAppIcon className={compact ? "h-3.5 w-3.5 text-[#4ce080]" : "h-4 w-4 text-[#4ce080]"} aria-hidden /> WhatsApp
      </a>
      <a href={`tel:${settings.phoneTel}`} className={linkClass}>
        <Phone className={compact ? "h-3.5 w-3.5 text-gold-pale" : "h-4 w-4 text-gold-pale"} aria-hidden /> Call
      </a>
      <a href={`mailto:${settings.email}`} className={linkClass}>
        <Mail className={compact ? "h-3.5 w-3.5 text-gold-pale" : "h-4 w-4 text-gold-pale"} aria-hidden /> Email
      </a>
    </div>
  );
}
