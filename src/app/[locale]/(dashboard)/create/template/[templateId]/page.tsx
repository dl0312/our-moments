import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { createStory } from "@/services/story/actions";
import { getTemplateById } from "@/services/template/queries";
import { getLocale } from "next-intl/server";
import {
  applyProfileToTemplateBlocks,
  buildPersonalizedCover,
  buildPersonalizedTitle,
} from "@/lib/story/defaults";
import { getOptionalProfile, isOnboardingRequired } from "@/services/auth/actions";

interface Props {
  params: Promise<{ templateId: string }>;
}

export default async function CreateFromTemplatePage({ params }: Props) {
  const { templateId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return redirect("/login");

  const locale = await getLocale();
  const localeKey = (locale === "ko" ? "ko" : "en") as "ko" | "en";
  const needOnboarding = await isOnboardingRequired();
  if (needOnboarding) {
    return redirect(`/${locale}/onboarding`);
  }
  const profile = await getOptionalProfile();
  const template = await getTemplateById(templateId);

  if (!template) {
    return redirect(`/${locale}/templates`);
  }

  // 템플릿 기반 스토리 생성
  const personalizedTitle =
    buildPersonalizedTitle(profile, localeKey) || template.name;
  const personalizedCover = buildPersonalizedCover(profile, localeKey);

  const result = await createStory({
    title: personalizedTitle,
    mode: "template",
    purpose: template.purpose || undefined,
    template_id: template.id,
    theme: template.theme,
    cover: {
      ...template.cover,
      ...(personalizedCover || {}),
    },
    blocks: applyProfileToTemplateBlocks(template.blocks, profile, localeKey),
  });

  if (result.error || !result.data) {
    return redirect(`/${locale}/templates`);
  }

  // usage_count 증가 (best effort)
  try {
    await supabase
      .from("templates")
      .update({ usage_count: (template.usage_count || 0) + 1 })
      .eq("id", template.id);
  } catch {
    // 실패해도 무시
  }

  return redirect(`/${locale}/editor/${result.data.id}`);
}
