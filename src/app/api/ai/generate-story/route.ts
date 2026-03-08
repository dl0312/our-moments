import { generateObject } from "ai";
import { google } from "@ai-sdk/google";
import { createClient } from "@/utils/supabase/server";
import { AI_MODELS } from "@/lib/ai/config";
import { getAIUsage } from "@/services/ai/usage";
import { buildStoryGenerationPrompt } from "@/lib/ai/prompt";
import {
  generateStoryInputSchema,
  generateStoryOutputSchema,
  type GenerateStoryInput,
} from "@/lib/ai/generate-story-schema";
import { findThemeByName, getDefaultTheme } from "@/lib/story/themes";

export const maxDuration = 90;

export async function POST(req: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return Response.json({ message: "Unauthorized" }, { status: 401 });
  }

  // 입력 파싱 & 검증
  let input: GenerateStoryInput;
  try {
    const body = await req.json();
    input = generateStoryInputSchema.parse(body);
  } catch {
    return Response.json({ message: "Invalid input" }, { status: 400 });
  }

  // 사용량 체크
  const usage = await getAIUsage(user.id);
  if (!usage.canGenerate) {
    return Response.json(
      {
        message: "Monthly AI generation limit reached",
        code: "LIMIT_REACHED",
        used: usage.used,
        limit: usage.limit,
      },
      { status: 429 },
    );
  }

  // 로그 생성 (pending)
  const { data: logRow } = await supabase
    .from("ai_generation_logs")
    .insert({
      user_id: user.id,
      purpose: input.purpose,
      mood: input.mood,
      input_data: input,
      status: "pending",
    })
    .select("id")
    .single();

  const logId = logRow?.id;

  try {
    const systemPrompt = buildStoryGenerationPrompt(input, usage.limits);

    const { object } = await generateObject({
      model: google(AI_MODELS.storyGeneration),
      schema: generateStoryOutputSchema,
      system: systemPrompt,
      prompt: `Generate a ${input.purpose} story for ${input.recipientName} with a ${input.mood} mood.${input.additionalDetails ? ` Additional context: ${input.additionalDetails}` : ""}`,
    });

    // 테마 매칭
    const theme = findThemeByName(object.themeName) || getDefaultTheme();

    // 블록 id 할당 + 허용 블록 필터링
    const blocks = object.blocks
      .filter((b) => usage.limits.allowedBlockTypes.includes(b.type as never))
      .slice(0, usage.limits.maxBlocksPerGeneration)
      .map((b) => ({
        id: crypto.randomUUID(),
        type: b.type,
        hidden: false,
        content: b.content,
      }));

    // 로그 성공 업데이트
    if (logId) {
      await supabase
        .from("ai_generation_logs")
        .update({ status: "success", output_block_count: blocks.length })
        .eq("id", logId);
    }

    return Response.json({
      title: object.title,
      theme,
      cover: object.cover,
      blocks,
    });
  } catch (error) {
    // 로그 실패 업데이트
    if (logId) {
      await supabase
        .from("ai_generation_logs")
        .update({ status: "failed" })
        .eq("id", logId);
    }

    console.error("AI story generation failed:", error);
    return Response.json(
      { message: "Story generation failed. Please try again." },
      { status: 500 },
    );
  }
}
