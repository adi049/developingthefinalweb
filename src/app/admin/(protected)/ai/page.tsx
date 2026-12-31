import type { Metadata } from "next";
import { PageTitle } from "@/components/admin/ui";
import { AiManagerClient } from "@/components/admin/ai-manager";
import { getAiManagerData, type AiManagerData } from "@/lib/admin/ai-queries";
import { getAiEnvConfig, DEFAULT_WELCOME_MESSAGE } from "@/lib/ai/config";
import { getTelegramConfig } from "@/lib/telegram/config";

export const metadata: Metadata = { title: "AI Manager — Managed By Luna" };
export const dynamic = "force-dynamic";

const FALLBACK: AiManagerData = {
  settings: { enabled: true, welcomeMessage: DEFAULT_WELCOME_MESSAGE, instructions: "", updatedAt: null },
  sessions: [],
  messages: [],
  usage: [],
  usageTruncated: false,
  handoffs: [],
  setupIssue: "Phase 3 data couldn't be loaded. If you haven't yet, apply migration 20260101000004_phase3_ai_telegram.sql, then reload.",
};

/**
 * AI Manager (protected by the admin layout's requireAdmin). Shows
 * configuration booleans only — API keys/secrets are never rendered.
 */
export default async function AdminAiPage({ searchParams }: { searchParams: Promise<{ session?: string }> }) {
  const { session } = await searchParams;
  let data: AiManagerData;
  try {
    data = await getAiManagerData(session ?? null);
  } catch {
    data = FALLBACK;
  }
  const ai = getAiEnvConfig();
  const tg = getTelegramConfig();

  return (
    <>
      <PageTitle
        eyebrow="Luna AI + Telegram"
        title="AI Manager"
        detail="Control the website assistant and the Telegram owner bot: enable/pause Luna AI, set its greeting and approved instructions, read conversations and callback requests, monitor usage and failures, and run test responses. Keys are never shown here."
      />
      <AiManagerClient
        data={data}
        selectedSessionId={session ?? null}
        config={{
          openAiConfigured: ai.configured,
          openAiModel: ai.model,
          telegramConfigured: tg.configured,
          telegramWebhookSecretSet: Boolean(tg.webhookSecret),
          telegramAllowedCount: tg.allowedUserIds.size,
        }}
      />
    </>
  );
}
