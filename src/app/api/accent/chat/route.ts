import { z } from "zod";
import { getUser } from "@/lib/server/auth";
import { AIError, aiChat } from "@/lib/server/ai";
import { MAX_TURNS, TUTORS } from "@/lib/accent/tutors";

const body = z.object({
  accent: z.enum(["british", "american"]),
  topic: z.string().max(100).optional(),
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(2000) }))
    .min(1)
    .max(MAX_TURNS * 2),
});

// Simple per-user limit so one person cannot use up the free AI quota.
const recent = new Map<string, number[]>();
function allowed(key: string) {
  const now = Date.now();
  const list = (recent.get(key) ?? []).filter((t) => now - t < 60_000);
  if (list.length >= 15) return false;
  list.push(now);
  recent.set(key, list);
  return true;
}

export async function POST(req: Request) {
  const user = await getUser();
  if (!user) return Response.json({ error: "Please sign in to talk to a tutor." }, { status: 401 });
  if (!allowed(user.id)) return Response.json({ error: "You're sending messages very fast. Wait a moment and try again." }, { status: 429 });
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid request." }, { status: 400 });
  const { accent, topic, messages } = parsed.data;
  const tutor = TUTORS[accent];
  const system = `${tutor.persona}

You are having a spoken conversation with an IELTS student, ${user.name}, to help them get used to your accent and practise speaking. ${topic ? `Today's topic: ${topic}.` : ""}
Rules:
- Your reply is read aloud, so write plain spoken sentences: no lists, no markdown, no emojis.
- Keep each reply to 1–3 short sentences and end with a question that keeps the conversation going, like an IELTS Speaking Part 1 or Part 3 examiner would.
- If the student makes a clear grammar or word-choice mistake, first respond naturally, then add one short friendly correction starting with "Quick tip:".
- Stay on everyday and IELTS-style topics. If asked something unsafe or off-topic, gently steer back.`;
  try {
    const reply = await aiChat([{ role: "system", content: system }, ...messages], 220);
    return Response.json({ reply });
  } catch (e) {
    const status = e instanceof AIError ? e.status : 500;
    return Response.json({ error: e instanceof AIError ? e.message : "Something went wrong." }, { status });
  }
}
