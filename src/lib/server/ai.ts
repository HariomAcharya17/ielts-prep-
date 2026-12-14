import "server-only";
import { z } from "zod";

// Groq's free tier: open-weight models behind an OpenAI-compatible API.
// Groq retires models from time to time, so each tier lists fallbacks, and a
// rate limit (429) on one model moves on to the next.
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

const TIERS = {
  // Marking and the coach agent: stronger reasoning.
  smart: [process.env.GROQ_SMART_MODEL, "openai/gpt-oss-120b", "llama-3.3-70b-versatile", "openai/gpt-oss-20b"],
  // Live conversation: fast first token matters most.
  chat: [process.env.GROQ_CHAT_MODEL, "llama-3.3-70b-versatile", "openai/gpt-oss-20b", "llama-3.1-8b-instant"],
};
type Tier = keyof typeof TIERS;

export class AIError extends Error {
  constructor(
    message: string,
    public status = 502,
  ) {
    super(message);
  }
}

export const aiConfigured = () => Boolean(process.env.GROQ_API_KEY);

export interface ChatMessage {
  role: "system" | "user" | "assistant" | "tool";
  content: string | null;
  tool_calls?: { id: string; type: "function"; function: { name: string; arguments: string } }[];
  tool_call_id?: string;
}

export interface ToolDef {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
}

interface Completion {
  choices?: { message?: ChatMessage; finish_reason?: string }[];
}

/** Sends one chat request, trying each model in the tier until one answers. */
async function complete(tier: Tier, body: Record<string, unknown>): Promise<ChatMessage> {
  const key = process.env.GROQ_API_KEY;
  if (!key) {
    console.warn("AI request skipped: set GROQ_API_KEY (free at console.groq.com) in .env.local.");
    throw new AIError("AI features are not switched on yet. Add a free GROQ_API_KEY to .env.local.", 503);
  }
  const models = TIERS[tier].filter((m): m is string => Boolean(m));
  let lastError = "No model available";
  let rateLimited = false;
  for (const model of models) {
    const extras: Record<string, unknown> = model.includes("gpt-oss") ? { reasoning_effort: "low", include_reasoning: false } : {};
    let res: Response;
    try {
      res = await fetch(GROQ_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        body: JSON.stringify({ model, ...extras, ...body }),
        signal: AbortSignal.timeout(60_000),
      });
    } catch (e) {
      lastError = e instanceof Error ? e.message : String(e);
      continue;
    }
    if (res.status === 401) {
      console.error("Groq rejected GROQ_API_KEY (401).");
      throw new AIError("The AI key on this site is not valid.", 503);
    }
    if (res.status === 429) {
      rateLimited = true;
      lastError = "Rate limited";
      continue;
    }
    if (!res.ok) {
      lastError = `${res.status} ${(await res.text().catch(() => "")).slice(0, 300)}`;
      continue;
    }
    const data = (await res.json()) as Completion;
    const msg = data.choices?.[0]?.message;
    if (msg) return msg;
    lastError = "Empty response";
  }
  console.error("Groq request failed:", lastError);
  throw new AIError(rateLimited ? "The free AI limit was reached. Please try again in a minute." : "The AI service did not respond. Please try again.", rateLimited ? 429 : 502);
}

function extractJSON(text: string): unknown {
  const t = text.trim();
  try {
    return JSON.parse(t);
  } catch {
    const start = t.indexOf("{");
    const end = t.lastIndexOf("}");
    if (start >= 0 && end > start) return JSON.parse(t.slice(start, end + 1));
    throw new Error("Model did not return JSON");
  }
}

/** Asks for one JSON object that matches `schema`. Retries once if the reply does not fit. */
export async function aiJSON<T extends z.ZodType>(opts: {
  system: string;
  user: string;
  schema: T;
  maxTokens?: number;
  tier?: Tier;
}): Promise<z.infer<T>> {
  const schemaJson = z.toJSONSchema(opts.schema) as Record<string, unknown>;
  delete schemaJson.$schema;
  const messages: ChatMessage[] = [
    { role: "system", content: `${opts.system}\n\nReply with one JSON object only, matching this JSON Schema:\n${JSON.stringify(schemaJson)}` },
    { role: "user", content: opts.user },
  ];
  let problem = "";
  for (let attempt = 0; attempt < 2; attempt++) {
    const msg = await complete(opts.tier ?? "smart", {
      messages: problem ? [...messages, { role: "user", content: `Your last reply was invalid (${problem}). Reply again with valid JSON only.` }] : messages,
      temperature: 0.2,
      max_completion_tokens: opts.maxTokens ?? 2500,
      response_format: { type: "json_object" },
    });
    try {
      const parsed = opts.schema.safeParse(extractJSON(msg.content ?? ""));
      if (parsed.success) return parsed.data;
      problem = parsed.error.issues.slice(0, 3).map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
    } catch (e) {
      problem = e instanceof Error ? e.message : String(e);
    }
  }
  throw new AIError("The AI reply could not be read. Please try again.");
}

/** Plain conversational reply. */
export async function aiChat(messages: ChatMessage[], maxTokens = 300): Promise<string> {
  const msg = await complete("chat", { messages, temperature: 0.7, max_completion_tokens: maxTokens });
  return (msg.content ?? "").trim();
}

/**
 * Runs a tool-calling agent loop: the model asks for tools, we run them and send
 * back the results, until it answers without a tool call or the step limit is reached.
 */
export async function aiAgent(opts: {
  system: string;
  user: string;
  tools: ToolDef[];
  run: (name: string, args: Record<string, unknown>) => Promise<unknown>;
  maxSteps?: number;
  onToolCall?: (name: string, args: Record<string, unknown>) => void;
}): Promise<string> {
  const messages: ChatMessage[] = [
    { role: "system", content: opts.system },
    { role: "user", content: opts.user },
  ];
  const tools = opts.tools.map((t) => ({ type: "function", function: t }));
  for (let step = 0; step < (opts.maxSteps ?? 6); step++) {
    const msg = await complete("smart", { messages, tools, tool_choice: "auto", temperature: 0.2, max_completion_tokens: 2500 });
    messages.push({ role: "assistant", content: msg.content ?? "", ...(msg.tool_calls?.length ? { tool_calls: msg.tool_calls } : {}) });
    if (!msg.tool_calls?.length) return msg.content ?? "";
    for (const call of msg.tool_calls) {
      let args: Record<string, unknown> = {};
      try {
        args = JSON.parse(call.function.arguments || "{}");
      } catch {
        /* run with no arguments */
      }
      opts.onToolCall?.(call.function.name, args);
      let result: unknown;
      try {
        result = await opts.run(call.function.name, args);
      } catch (e) {
        result = { error: e instanceof Error ? e.message : String(e) };
      }
      messages.push({ role: "tool", tool_call_id: call.id, content: JSON.stringify(result).slice(0, 12_000) });
    }
  }
  // Out of steps: ask for the final answer without tools.
  messages.push({ role: "user", content: "Stop calling tools now and give your final answer." });
  const last = await complete("smart", { messages, temperature: 0.2, max_completion_tokens: 2500 });
  return last.content ?? "";
}

export { extractJSON };
