import "server-only";

/**
 * AI Manager reads (Phase 3). Always called after requireAdmin() in the
 * protected layout. Uses the cookie-authenticated SSR client so RLS
 * `is_admin()` policies govern every read — the service-role key is never
 * used in the dashboard.
 */
import { adminDb } from "@/lib/admin/queries";
import { DEFAULT_WELCOME_MESSAGE } from "@/lib/ai/config";

export interface AiSettingsRow {
  enabled: boolean;
  welcomeMessage: string;
  instructions: string;
  updatedAt: string | null;
}

export interface ChatSessionRow {
  id: string;
  channel: string;
  visitorId: string | null;
  telegramUserId: number | null;
  title: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessageRow {
  id: string;
  sessionId: string;
  role: string;
  content: string;
  toolName: string | null;
  createdAt: string;
}

export interface AiUsageRow {
  id: string;
  sessionId: string | null;
  source: string;
  model: string;
  inputTokens: number | null;
  outputTokens: number | null;
  totalTokens: number | null;
  toolCalls: number;
  status: string;
  errorCode: string | null;
  latencyMs: number | null;
  createdAt: string;
}

export interface HandoffRow {
  id: string;
  sessionId: string | null;
  name: string;
  contact: string;
  message: string;
  status: string;
  createdAt: string;
}

export interface AiManagerData {
  settings: AiSettingsRow;
  sessions: ChatSessionRow[];
  messages: ChatMessageRow[];
  usage: AiUsageRow[];
  usageTruncated: boolean;
  handoffs: HandoffRow[];
  setupIssue: string | null;
}

const DEFAULT_SETTINGS_ROW: AiSettingsRow = {
  enabled: true,
  welcomeMessage: DEFAULT_WELCOME_MESSAGE,
  instructions: "",
  updatedAt: null,
};

export async function getAiManagerData(selectedSessionId?: string | null): Promise<AiManagerData> {
  const supabase = await adminDb();
  let setupIssue: string | null = null;
  const markIssue = () => {
    setupIssue = "Some Phase 3 data couldn't be loaded. If you haven't yet, apply migration 20260101000004_phase3_ai_telegram.sql, then reload.";
  };

  let settings = DEFAULT_SETTINGS_ROW;
  try {
    const { data, error } = await supabase
      .from("ai_settings")
      .select("enabled, welcome_message, instructions, updated_at")
      .eq("id", 1)
      .maybeSingle();
    if (error) markIssue();
    else if (data) {
      settings = {
        enabled: data.enabled !== false,
        welcomeMessage: typeof data.welcome_message === "string" && data.welcome_message.trim() ? data.welcome_message : DEFAULT_WELCOME_MESSAGE,
        instructions: typeof data.instructions === "string" ? data.instructions : "",
        updatedAt: (data.updated_at as string | null) ?? null,
      };
    }
  } catch {
    markIssue();
  }

  let sessions: ChatSessionRow[] = [];
  try {
    const { data, error } = await supabase.from("chat_sessions").select("*").order("updated_at", { ascending: false }).limit(30);
    if (error) markIssue();
    else {
      sessions = ((data ?? []) as Record<string, unknown>[]).map((r) => ({
        id: String(r.id),
        channel: String(r.channel ?? "web"),
        visitorId: (r.visitor_id as string | null) ?? null,
        telegramUserId: (r.telegram_user_id as number | null) ?? null,
        title: (r.title as string | null) ?? null,
        status: String(r.status ?? "active"),
        createdAt: String(r.created_at ?? ""),
        updatedAt: String(r.updated_at ?? ""),
      }));
    }
  } catch {
    markIssue();
  }

  let messages: ChatMessageRow[] = [];
  if (selectedSessionId) {
    try {
      const { data, error } = await supabase
        .from("chat_messages")
        .select("*")
        .eq("session_id", selectedSessionId)
        .order("created_at", { ascending: true })
        .limit(200);
      if (error) markIssue();
      else {
        messages = ((data ?? []) as Record<string, unknown>[]).map((r) => ({
          id: String(r.id),
          sessionId: String(r.session_id ?? ""),
          role: String(r.role ?? "user"),
          content: String(r.content ?? ""),
          toolName: (r.tool_name as string | null) ?? null,
          createdAt: String(r.created_at ?? ""),
        }));
      }
    } catch {
      markIssue();
    }
  }

  let usage: AiUsageRow[] = [];
  let usageTruncated = false;
  try {
    const { data, error } = await supabase.from("ai_usage_logs").select("*").order("created_at", { ascending: false }).limit(500);
    if (error) markIssue();
    else {
      usageTruncated = (data ?? []).length >= 500;
      usage = ((data ?? []) as Record<string, unknown>[]).map((r) => ({
        id: String(r.id),
        sessionId: (r.session_id as string | null) ?? null,
        source: String(r.source ?? ""),
        model: String(r.model ?? ""),
        inputTokens: (r.input_tokens as number | null) ?? null,
        outputTokens: (r.output_tokens as number | null) ?? null,
        totalTokens: (r.total_tokens as number | null) ?? null,
        toolCalls: Number(r.tool_calls ?? 0),
        status: String(r.status ?? ""),
        errorCode: (r.error_code as string | null) ?? null,
        latencyMs: (r.latency_ms as number | null) ?? null,
        createdAt: String(r.created_at ?? ""),
      }));
    }
  } catch {
    markIssue();
  }

  let handoffs: HandoffRow[] = [];
  try {
    const { data, error } = await supabase.from("human_handoff_requests").select("*").order("created_at", { ascending: false }).limit(30);
    if (error) markIssue();
    else {
      handoffs = ((data ?? []) as Record<string, unknown>[]).map((r) => ({
        id: String(r.id),
        sessionId: (r.session_id as string | null) ?? null,
        name: String(r.name ?? ""),
        contact: String(r.contact ?? ""),
        message: String(r.message ?? ""),
        status: String(r.status ?? "new"),
        createdAt: String(r.created_at ?? ""),
      }));
    }
  } catch {
    markIssue();
  }

  return { settings, sessions, messages, usage, usageTruncated, handoffs, setupIssue };
}
