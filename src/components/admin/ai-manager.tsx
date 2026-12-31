"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { AlertTriangle, Bot, CheckCircle2, MessagesSquare, Plus, Send, ShieldCheck, Sparkles } from "lucide-react";
import {
  AdminButton,
  AdminField,
  adminInputClass,
  adminTextareaClass,
  StatusBadge,
} from "@/components/admin/ui";
import { runAiTestAction, saveAiSettingsAction, updateHandoffStatusAction } from "@/lib/admin/ai-actions";
import type { AiManagerData } from "@/lib/admin/ai-queries";
import { cn } from "@/lib/utils";

interface ConfigHints {
  openAiConfigured: boolean;
  openAiModel: string;
  telegramConfigured: boolean;
  telegramWebhookSecretSet: boolean;
  telegramAllowedCount: number;
}

interface TestMessage {
  role: "user" | "assistant";
  content: string;
  error?: boolean;
}

function fmtDate(iso: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

const cardClass = "glass-frosted rounded-[var(--radius-card)] p-6 shadow-[0_18px_45px_-24px_rgba(28,22,38,0.35)]";

export function AiManagerClient({ data, config, selectedSessionId }: { data: AiManagerData; config: ConfigHints; selectedSessionId: string | null }) {
  const [enabled, setEnabled] = useState(data.settings.enabled);
  const [welcome, setWelcome] = useState(data.settings.welcomeMessage);
  const [instructions, setInstructions] = useState(data.settings.instructions);
  const [saving, setSaving] = useState(false);
  const [saveNote, setSaveNote] = useState<{ ok: boolean; text: string } | null>(null);

  const [testMessages, setTestMessages] = useState<TestMessage[]>([]);
  const [testDraft, setTestDraft] = useState("");
  const [testBusy, setTestBusy] = useState(false);
  const [testSessionId, setTestSessionId] = useState<string | null>(null);
  const [testMeta, setTestMeta] = useState<string | null>(null);

  const [handoffs, setHandoffs] = useState(data.handoffs);
  const [handoffBusyId, setHandoffBusyId] = useState<string | null>(null);

  const usageStats = useMemo(() => {
    const rows = data.usage;
    const by = (s: string) => rows.filter((r) => r.status === s).length;
    const tokens = rows.reduce((sum, r) => sum + (r.totalTokens ?? (r.inputTokens ?? 0) + (r.outputTokens ?? 0)), 0);
    const toolCalls = rows.reduce((sum, r) => sum + (r.toolCalls ?? 0), 0);
    const failures = rows.filter((r) => r.status !== "success").slice(0, 8);
    return { total: rows.length, success: by("success"), error: by("error"), rateLimited: by("rate_limited"), disabled: by("disabled"), tokens, toolCalls, failures };
  }, [data.usage]);

  const saveSettings = async () => {
    setSaving(true);
    setSaveNote(null);
    const res = await saveAiSettingsAction({ enabled, welcomeMessage: welcome, instructions });
    setSaving(false);
    setSaveNote(res.ok ? { ok: true, text: "Settings saved. The website assistant uses them immediately." } : { ok: false, text: res.error });
  };

  const sendTest = async (e: FormEvent) => {
    e.preventDefault();
    const text = testDraft.trim();
    if (!text || testBusy) return;
    setTestMessages((prev) => [...prev, { role: "user", content: text }]);
    setTestDraft("");
    setTestBusy(true);
    const res = await runAiTestAction({ message: text, sessionId: testSessionId });
    setTestBusy(false);
    if (res.ok) {
      setTestSessionId(res.sessionId);
      setTestMeta(`${res.model} · ${res.toolCalls} tool call${res.toolCalls === 1 ? "" : "s"} · ${res.totalTokens} tokens`);
      setTestMessages((prev) => [...prev, { role: "assistant", content: res.text }]);
    } else {
      setTestMessages((prev) => [...prev, { role: "assistant", content: res.error, error: true }]);
    }
  };

  const updateHandoff = async (id: string, status: string) => {
    setHandoffBusyId(id);
    const res = await updateHandoffStatusAction(id, status);
    setHandoffBusyId(null);
    if (res.ok) setHandoffs((prev) => prev.map((h) => (h.id === id ? { ...h, status } : h)));
  };

  const visibleTranscript = data.messages.filter((m) => m.role === "user" || m.role === "assistant");
  const toolTranscript = data.messages.filter((m) => m.role === "tool");

  return (
    <div className="space-y-6">
      {data.setupIssue && (
        <div className="flex gap-3 rounded-[var(--radius-card)] border border-amber-500/40 bg-amber-500/10 px-5 py-4 text-sm text-amber-900" role="alert">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden />
          <p>{data.setupIssue}</p>
        </div>
      )}

      {/* Configuration status — booleans only, never key values */}
      <section className={cardClass} aria-label="Integration status">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
          <ShieldCheck className="h-5 w-5 text-gold" aria-hidden /> Integration status
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/60 bg-white/60 px-4 py-3.5">
            <p className="font-mono text-[10px] tracking-[0.16em] text-ink-faint uppercase">OpenAI (Luna AI)</p>
            <p className="mt-1.5 text-sm font-semibold text-ink">
              {config.openAiConfigured ? `Configured · ${config.openAiModel}` : "Not configured"}
            </p>
            <p className="mt-0.5 text-xs text-ink-soft">{config.openAiConfigured ? "Server-side only. The key is never shown here or in the browser." : "Set OPENAI_API_KEY on the server (see docs/setup/OPENAI_SETUP.md)."}</p>
          </div>
          <div className="rounded-2xl border border-white/60 bg-white/60 px-4 py-3.5">
            <p className="font-mono text-[10px] tracking-[0.16em] text-ink-faint uppercase">Telegram bot</p>
            <p className="mt-1.5 text-sm font-semibold text-ink">{config.telegramConfigured ? "Configured" : "Not configured"}</p>
            <p className="mt-0.5 text-xs text-ink-soft">
              Webhook secret {config.telegramWebhookSecretSet ? "set" : "missing"} · {config.telegramAllowedCount} authorized owner ID{config.telegramAllowedCount === 1 ? "" : "s"}.
            </p>
          </div>
          <div className="rounded-2xl border border-white/60 bg-white/60 px-4 py-3.5">
            <p className="font-mono text-[10px] tracking-[0.16em] text-ink-faint uppercase">Website assistant</p>
            <p className="mt-1.5 text-sm font-semibold text-ink">{enabled ? "Enabled" : "Paused by owner"}</p>
            <p className="mt-0.5 text-xs text-ink-soft">When paused, website visitors see human contact options instead of chat.</p>
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        {/* Settings */}
        <section className={cardClass} aria-label="Assistant settings">
          <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
            <Sparkles className="h-5 w-5 text-gold" aria-hidden /> Luna AI settings
          </h2>
          <div className="mt-5 space-y-5">
            <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-white/60 bg-white/60 px-4 py-3.5">
              <span>
                <span className="block text-sm font-semibold text-ink">Enable website assistant</span>
                <span className="block text-xs text-ink-soft">Visitors can chat with Luna AI on the public site.</span>
              </span>
              <input
                type="checkbox"
                checked={enabled}
                onChange={(e) => setEnabled(e.target.checked)}
                className="h-5 w-5 shrink-0 accent-[#8a5f14]"
                aria-label="Enable website assistant"
              />
            </label>
            <AdminField label="Welcome message" hint="The first assistant message visitors see.">
              <textarea
                value={welcome}
                onChange={(e) => setWelcome(e.target.value)}
                maxLength={500}
                rows={2}
                className={adminTextareaClass}
              />
            </AdminField>
            <AdminField label="Approved instructions" hint="Extra guidance for Luna AI. It can never unlock private data, unpublished content or new prices/offers — tools only expose published content and approved actions.">
              <textarea
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                maxLength={5000}
                rows={4}
                placeholder="e.g. Prefer suggesting a discovery call for timelines. Tone: warm, brief, Hinglish-friendly."
                className={adminTextareaClass}
              />
            </AdminField>
            <div className="flex flex-wrap items-center gap-3">
              <AdminButton onClick={saveSettings} loading={saving}>Save settings</AdminButton>
              {saveNote && (
                <p role="status" className={cn("inline-flex items-center gap-1.5 text-sm", saveNote.ok ? "text-emerald-700" : "text-crimson")}>
                  {saveNote.ok ? <CheckCircle2 className="h-4 w-4" aria-hidden /> : <AlertTriangle className="h-4 w-4" aria-hidden />}
                  {saveNote.text}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Test responses */}
        <section className={cardClass} aria-label="Test Luna AI">
          <div className="flex items-start justify-between gap-3">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
              <Bot className="h-5 w-5 text-gold" aria-hidden /> Test responses
            </h2>
            <button
              type="button"
              onClick={() => { setTestMessages([]); setTestSessionId(null); setTestMeta(null); }}
              className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 px-3.5 py-2 font-mono text-[10px] tracking-[0.12em] text-ink-soft uppercase transition-colors hover:border-gold hover:text-ink"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden /> New test
            </button>
          </div>
          <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">
            Runs the same public assistant visitors use (published content only). Try “What services help clinics?” or “Show recent portfolio work”.
            {!config.openAiConfigured && " OpenAI is not configured yet, so tests will explain that instead of faking a reply."}
          </p>
          <div className="mt-4 h-56 space-y-2.5 overflow-y-auto rounded-2xl border border-white/60 bg-white/50 p-4" role="log" aria-label="Test conversation">
            {testMessages.length === 0 && <p className="text-sm text-ink-faint">No test messages yet.</p>}
            {testMessages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                <p
                  className={cn(
                    "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words",
                    m.role === "user"
                      ? "rounded-br-md bg-gradient-to-br from-gold-bright to-[#8a5f14] font-medium text-[#241a05]"
                      : m.error
                        ? "rounded-bl-md border border-crimson/30 bg-crimson/10 text-crimson"
                        : "glass-frosted rounded-bl-md text-ink",
                  )}
                >
                  {m.content}
                </p>
              </div>
            ))}
            {testBusy && <p className="text-xs text-ink-faint">Luna is thinking…</p>}
          </div>
          {testMeta && <p className="mt-2 font-mono text-[11px] tracking-wide text-ink-faint">Last run: {testMeta}</p>}
          <form onSubmit={sendTest} className="mt-3 flex gap-2">
            <label htmlFor="ai-test-input" className="sr-only">Test message</label>
            <input
              id="ai-test-input"
              value={testDraft}
              onChange={(e) => setTestDraft(e.target.value)}
              disabled={testBusy}
              maxLength={2000}
              placeholder="Ask Luna something…"
              className={cn(adminInputClass, "flex-1")}
            />
            <AdminButton type="submit" loading={testBusy} disabled={!testDraft.trim()}>
              <Send className="h-4 w-4" aria-hidden /> Send
            </AdminButton>
          </form>
        </section>
      </div>

      {/* Usage */}
      <section className={cardClass} aria-label="AI usage">
        <h2 className="font-display text-lg font-bold text-ink">API usage & failures</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
          {[
            ["Runs", String(usageStats.total)],
            ["Successful", String(usageStats.success)],
            ["Failed", String(usageStats.error)],
            ["Rate limited", String(usageStats.rateLimited)],
            ["Tokens", usageStats.tokens.toLocaleString("en-IN")],
            ["Tool calls", String(usageStats.toolCalls)],
          ].map(([label, value]) => (
            <div key={label} className="rounded-2xl border border-white/60 bg-white/60 px-4 py-3.5 text-center">
              <p className="font-display text-xl font-extrabold text-ink">{value}</p>
              <p className="mt-1 font-mono text-[9px] tracking-[0.16em] text-ink-faint uppercase">{label}</p>
            </div>
          ))}
        </div>
        <p className="mt-2 text-xs text-ink-faint">
          Based on the latest {data.usage.length} runs{data.usageTruncated ? " (500 shown — older runs are still stored)" : ""}. Failed/disabled runs never show visitor content here.
        </p>
        {usageStats.failures.length > 0 ? (
          <ul className="mt-4 divide-y divide-ink/8">
            {usageStats.failures.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5 text-sm">
                <span className={cn("rounded-full border px-2.5 py-0.5 font-mono text-[9px] tracking-[0.14em] uppercase", r.status === "error" ? "border-crimson/30 bg-crimson/10 text-crimson" : "border-ink/15 bg-ink/5 text-ink-soft")}>
                  {r.status}
                </span>
                <span className="text-ink-soft">{fmtDate(r.createdAt)} · {r.source} · {r.model || "—"}{r.errorCode ? ` · ${r.errorCode}` : ""}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-ink-faint">No failed, rate-limited or disabled runs in the latest {data.usage.length}.</p>
        )}
      </section>

      {/* Conversations */}
      <section className={cardClass} aria-label="Conversations">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
          <MessagesSquare className="h-5 w-5 text-gold" aria-hidden /> Conversations
        </h2>
        <p className="mt-1.5 text-[13px] text-ink-soft">Website chats, Telegram owner chats and admin tests are stored separately by channel.</p>
        {data.sessions.length === 0 ? (
          <p className="mt-4 text-sm text-ink-faint">No conversations yet. They appear here once someone uses Luna AI or the Telegram bot.</p>
        ) : (
          <ul className="mt-4 divide-y divide-ink/8">
            {data.sessions.map((s) => (
              <li key={s.id}>
                <Link
                  href={`/admin/ai?session=${s.id}`}
                  aria-current={selectedSessionId === s.id ? "true" : undefined}
                  className={cn("flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl px-3 py-2.5 text-sm transition-colors hover:bg-ink/5", selectedSessionId === s.id && "glass-frosted")}
                >
                  <span className="rounded-full border border-gold/40 bg-gold/10 px-2.5 py-0.5 font-mono text-[9px] tracking-[0.14em] text-[#8a5f14] uppercase">{s.channel}</span>
                  <span className="min-w-0 flex-1 truncate font-medium text-ink">{s.title?.trim() || "(no title)"}</span>
                  <span className="text-xs text-ink-faint">{s.status} · updated {fmtDate(s.updatedAt)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}

        {selectedSessionId && (
          <div className="mt-5 border-t border-ink/10 pt-5">
            <h3 className="font-display text-base font-bold text-ink">
              Transcript <span className="font-mono text-[11px] font-normal text-ink-faint">({selectedSessionId.slice(0, 8)}…)</span>
            </h3>
            {visibleTranscript.length === 0 ? (
              <p className="mt-3 text-sm text-ink-faint">No visitor/assistant messages in this conversation.</p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {visibleTranscript.map((m) => (
                  <div key={m.id} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                    <div className={cn("max-w-[88%] rounded-2xl px-3.5 py-2.5", m.role === "user" ? "rounded-br-md bg-gradient-to-br from-gold-bright to-[#8a5f14]" : "glass-frosted rounded-bl-md")}>
                      <p className={cn("font-mono text-[9px] tracking-[0.16em] uppercase", m.role === "user" ? "text-[#241a05]/70" : "text-ink-faint")}>
                        {m.role === "user" ? "Visitor / owner" : "Luna AI"} · {fmtDate(m.createdAt)}
                      </p>
                      <p className={cn("mt-1 text-sm leading-relaxed whitespace-pre-wrap break-words", m.role === "user" ? "font-medium text-[#241a05]" : "text-ink")}>{m.content}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {toolTranscript.length > 0 && (
              <details className="mt-4">
                <summary className="cursor-pointer font-mono text-[11px] tracking-[0.14em] text-ink-soft uppercase">
                  Tool results ({toolTranscript.length}) — operational log
                </summary>
                <ul className="mt-2 space-y-1.5">
                  {toolTranscript.map((m) => (
                    <li key={m.id} className="rounded-xl bg-ink/5 px-3 py-2 font-mono text-[11px] break-words text-ink-soft">
                      {m.toolName ?? "tool"}: {(m.content ?? "").slice(0, 300)}
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </div>
        )}
      </section>

      {/* Handoffs */}
      <section className={cardClass} aria-label="Human handoff requests">
        <h2 className="font-display text-lg font-bold text-ink">Human handoff requests</h2>
        {handoffs.length === 0 ? (
          <p className="mt-3 text-sm text-ink-faint">No callback requests yet. When a visitor asks Luna AI for a human, the request appears here (and in Telegram).</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {handoffs.map((h) => (
              <li key={h.id} className="rounded-2xl border border-white/60 bg-white/60 px-4 py-3.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <p className="text-sm font-semibold text-ink">{h.name}</p>
                  <StatusBadge status={h.status} />
                  <span className="text-xs text-ink-faint">{fmtDate(h.createdAt)}</span>
                </div>
                <p className="mt-1 text-sm text-ink-soft">{h.contact}</p>
                {h.message && <p className="mt-1 text-sm leading-relaxed text-ink-soft">{h.message}</p>}
                <div className="mt-3 flex flex-wrap gap-2">
                  {(["new", "contacted", "closed"] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      disabled={h.status === s || handoffBusyId === h.id}
                      onClick={() => void updateHandoff(h.id, s)}
                      className={cn(
                        "rounded-full px-3.5 py-1.5 font-mono text-[10px] tracking-[0.12em] uppercase transition-all",
                        h.status === s ? "bg-abyss text-ivory" : "border border-ink/15 text-ink-soft hover:border-gold hover:text-ink disabled:opacity-50",
                      )}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
