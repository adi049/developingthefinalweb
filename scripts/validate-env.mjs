#!/usr/bin/env node
/**
 * Environment validation for Managed By Luna.
 *
 * Reads (in increasing precedence): .env, .env.local, process.env.
 * Prints variable NAMES and set/missing status only — never values.
 * Exits 1 when a core-required variable is missing so CI/hosts can gate.
 *
 * Run: npm run validate:env
 */
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();

function parseEnvFile(path) {
  const out = {};
  if (!existsSync(path)) return out;
  for (const rawLine of readFileSync(path, "utf8").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const body = line.startsWith("export ") ? line.slice(7) : line;
    const eq = body.indexOf("=");
    if (eq === -1) continue;
    const key = body.slice(0, eq).trim();
    let value = body.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (/^[A-Za-z_][A-Za-z0-9_]*$/.test(key)) out[key] = value;
  }
  return out;
}

const sources = [".env", ".env.local"].map((f) => resolve(root, f)).filter((p) => existsSync(p));
const values = {};
for (const p of sources) Object.assign(values, parseEnvFile(p));
for (const [k, v] of Object.entries(process.env)) if (v !== undefined) values[k] = v;

const has = (name) => typeof values[name] === "string" && values[name].trim().length > 0;
// The app accepts the legacy anon-key name as an alias for the publishable key.
const publishableSet = has("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY") || has("NEXT_PUBLIC_SUPABASE_ANON_KEY");

const core = [
  { label: "NEXT_PUBLIC_SUPABASE_URL", set: has("NEXT_PUBLIC_SUPABASE_URL"), hint: "Supabase → Project Settings → API → Project URL" },
  { label: "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY)", set: publishableSet, hint: "Supabase → Project Settings → API → Publishable key" },
  { label: "SUPABASE_SERVICE_ROLE_KEY", set: has("SUPABASE_SERVICE_ROLE_KEY"), hint: "Supabase → Project Settings → API → service_role key (server-only)" },
];

const optional = [
  { label: "NEXT_PUBLIC_SITE_URL", set: has("NEXT_PUBLIC_SITE_URL"), hint: "optional — defaults to https://managedbyluna.com" },
  { label: "OPENAI_API_KEY", set: has("OPENAI_API_KEY"), hint: "required only for Luna AI chat" },
  { label: "OPENAI_MODEL", set: has("OPENAI_MODEL"), hint: "optional — defaults to gpt-4o-mini" },
  { label: "TELEGRAM_BOT_TOKEN", set: has("TELEGRAM_BOT_TOKEN"), hint: "required only for the Telegram bot" },
  { label: "TELEGRAM_WEBHOOK_SECRET", set: has("TELEGRAM_WEBHOOK_SECRET"), hint: "required only for the Telegram webhook" },
  { label: "TELEGRAM_ALLOWED_USER_IDS", set: has("TELEGRAM_ALLOWED_USER_IDS"), hint: "required only for the Telegram bot (numeric IDs)" },
  { label: "RATE_LIMIT_HMAC_SECRET", set: has("RATE_LIMIT_HMAC_SECRET"), hint: "recommended — HMACs rate-limit identifiers" },
  { label: "AI_GLOBAL_DAILY_LIMIT", set: has("AI_GLOBAL_DAILY_LIMIT"), hint: "optional — global daily AI budget (default 1000)" },
];

const line = (ok, label, hint) => `  ${ok ? "✓ SET     " : "✗ MISSING "} ${label}${hint ? `  — ${hint}` : ""}`;

console.log("Managed By Luna — environment validation");
console.log(`  Sources: ${sources.length ? sources.map((p) => p.replace(root, ".")).join(", ") : "process.env only (no .env/.env.local found)"}`);
console.log("");
console.log("Core (required for Supabase content, admin, enquiries, AI/Telegram server routes):");
for (const v of core) console.log(line(v.set, v.label, v.set ? undefined : v.hint));
console.log("");
console.log("Optional integrations:");
for (const v of optional) console.log(line(v.set, v.label, v.set ? undefined : v.hint));

const warnings = [];
if (has("OPENAI_MODEL") && !has("OPENAI_API_KEY")) {
  warnings.push("OPENAI_MODEL is set but OPENAI_API_KEY is missing — Luna AI will stay unavailable.");
}
const tgNames = ["TELEGRAM_BOT_TOKEN", "TELEGRAM_WEBHOOK_SECRET", "TELEGRAM_ALLOWED_USER_IDS"];
const tgSet = tgNames.filter(has);
if (tgSet.length > 0 && tgSet.length < tgNames.length) {
  warnings.push(`Telegram is only partially configured — missing: ${tgNames.filter((n) => !has(n)).join(", ")}. The webhook fails closed until all three are set.`);
}
if (has("TELEGRAM_ALLOWED_USER_IDS")) {
  const entries = values.TELEGRAM_ALLOWED_USER_IDS.split(",").map((s) => s.trim()).filter(Boolean);
  const invalid = entries.filter((e) => !/^\d+$/.test(e));
  if (entries.length === 0) warnings.push("TELEGRAM_ALLOWED_USER_IDS contains no entries.");
  if (invalid.length) warnings.push(`TELEGRAM_ALLOWED_USER_IDS has ${invalid.length} non-numeric entr${invalid.length === 1 ? "y" : "ies"} — only numeric user IDs are accepted.`);
}
for (const name of ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SITE_URL"]) {
  if (has(name)) {
    try {
      new URL(values[name].trim());
    } catch {
      warnings.push(`${name} is set but does not look like a valid URL — check the value in your env file (not printed here).`);
    }
  }
}
if (!has("RATE_LIMIT_HMAC_SECRET")) {
  warnings.push("RATE_LIMIT_HMAC_SECRET is unset — rate-limit identifiers will use plain SHA-256 (acceptable, HMAC recommended).");
}

if (warnings.length) {
  console.log("");
  console.log("Warnings:");
  for (const w of warnings) console.log(`  ! ${w}`);
}

const missingCore = core.filter((v) => !v.set);
console.log("");
if (missingCore.length) {
  console.log(`Result: ${missingCore.length} core variable(s) missing. The site runs in local-seed fallback (dev) / empty content (production) until these are set.`);
  process.exit(1);
}
console.log("Result: core configuration present. Optional integrations report their own status above.");
