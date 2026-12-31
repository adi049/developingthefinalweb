import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Luna AI configuration (server-only).
 *
 * - OPENAI_API_KEY: required for the assistant to run at all. Never
 *   exposed to the browser; the website degrades to an honest
 *   "assistant unavailable" state with human contact options.
 * - OPENAI_MODEL: optional override (defaults to gpt-4o-mini).
 * - Behavioural settings (enabled, welcome message, owner instructions)
 *   live in the `ai_settings` table so the owner can change them from
 *   the admin AI Manager without redeploying.
 */
export interface AiEnvConfig {
  apiKey: string | null;
  model: string;
  configured: boolean;
}

export const DEFAULT_AI_MODEL = "gpt-4o-mini";

export const DEFAULT_WELCOME_MESSAGE =
  "Hi, welcome to Managed By Luna. I'm Luna AI. What are you looking to build, improve or automate?";

export function getAiEnvConfig(): AiEnvConfig {
  const apiKey = process.env.OPENAI_API_KEY?.trim() || null;
  return {
    apiKey,
    model: process.env.OPENAI_MODEL?.trim() || DEFAULT_AI_MODEL,
    configured: apiKey !== null,
  };
}

export interface AiSettings {
  enabled: boolean;
  welcomeMessage: string;
  instructions: string;
}

const FALLBACK_SETTINGS: AiSettings = {
  enabled: true,
  welcomeMessage: DEFAULT_WELCOME_MESSAGE,
  instructions: "",
};

/** Reads the singleton ai_settings row. Falls back to safe defaults when
 *  Supabase is unconfigured or the row is missing (never throws). */
export async function getAiSettings(client: SupabaseClient | null): Promise<AiSettings> {
  if (!client) return FALLBACK_SETTINGS;
  try {
    const { data, error } = await client
      .from("ai_settings")
      .select("enabled, welcome_message, instructions")
      .eq("id", 1)
      .maybeSingle();
    if (error || !data) return FALLBACK_SETTINGS;
    return {
      enabled: data.enabled !== false,
      welcomeMessage: typeof data.welcome_message === "string" && data.welcome_message.trim() ? data.welcome_message : DEFAULT_WELCOME_MESSAGE,
      instructions: typeof data.instructions === "string" ? data.instructions : "",
    };
  } catch {
    return FALLBACK_SETTINGS;
  }
}
