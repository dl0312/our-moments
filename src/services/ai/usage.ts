"use server";

import { createClient } from "@/utils/supabase/server";
import { getLimitsForPlan, type AIGenerationLimits } from "@/lib/ai/limits";
import { UNIFIED_PLANS } from "@/lib/payment/plans";

export interface AIUsageInfo {
  used: number;
  limit: number;
  canGenerate: boolean;
  planSlug: string;
  limits: AIGenerationLimits;
}

export async function getAIUsage(userId: string): Promise<AIUsageInfo> {
  const supabase = await createClient();

  // 구독 플랜 확인
  const { data: sub } = await supabase
    .from("subscriptions")
    .select("plan_id, status, payment_provider")
    .eq("user_id", userId)
    .in("status", ["active", "trialing"])
    .maybeSingle();

  let planSlug = "free";
  if (sub?.plan_id) {
    const matched = UNIFIED_PLANS.find((p) => {
      switch (sub.payment_provider) {
        case "lemon":
          return p.lemonVariantId === sub.plan_id;
        case "paddle":
          return p.paddlePriceId === sub.plan_id;
        case "toss":
          return p.tossPlanKey === sub.plan_id;
        default:
          return false;
      }
    });
    if (matched) planSlug = matched.slug;
  }

  const limits = getLimitsForPlan(planSlug);

  // 이번 달 사용량 조회
  const { data: count } = await supabase.rpc("get_ai_generation_count", {
    p_user_id: userId,
  });

  const used = count ?? 0;
  const canGenerate =
    limits.maxGenerationsPerMonth === -1 ||
    used < limits.maxGenerationsPerMonth;

  return {
    used,
    limit: limits.maxGenerationsPerMonth,
    canGenerate,
    planSlug,
    limits,
  };
}
