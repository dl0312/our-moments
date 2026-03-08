import { streamText, type UIMessage } from "ai";
import { google } from "@ai-sdk/google";
import { createClient } from "@/utils/supabase/server";
import { buildAiProfileContext } from "@/lib/profile/optionalProfile";

/** UIMessage (parts) -> ModelMessage (content) 변환 */
function toModelMessages(uiMessages: UIMessage[]) {
  return uiMessages.map((msg) => {
    const text =
      msg.parts
        ?.filter(
          (p): p is { type: "text"; text: string } => p.type === "text"
        )
        .map((p) => p.text)
        .join("") || "";
    return { role: msg.role as "user" | "assistant", content: text };
  });
}

export const maxDuration = 60;

export async function POST(req: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { messages }: { messages: UIMessage[] } = await req.json();
  const { data: profileRow } = await supabase
    .from("users")
    .select("full_name, gender, age, mbti")
    .eq("id", user.id)
    .maybeSingle();

  const profileContext = buildAiProfileContext({
    fullName: profileRow?.full_name ?? null,
    gender: profileRow?.gender ?? null,
    age: profileRow?.age ?? null,
    mbti: profileRow?.mbti ?? null,
  });
  const systemPrompt = [
    "You are a helpful AI assistant.",
    profileContext,
  ]
    .filter(Boolean)
    .join("\n\n");

  const result = streamText({
    model: google("gemini-2.5-flash"),
    system: systemPrompt,
    messages: toModelMessages(messages),
  });

  return result.toTextStreamResponse();
}
