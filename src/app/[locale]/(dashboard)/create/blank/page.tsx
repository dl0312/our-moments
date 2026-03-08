import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { createStory } from "@/services/story/actions";
import { getDefaultTheme } from "@/lib/story/themes";
import {
  buildPersonalizedCover,
  buildPersonalizedTitle,
  createPersonalizedChapterBlock,
} from "@/lib/story/defaults";
import { getLocale } from "next-intl/server";
import { getOptionalProfile, isOnboardingRequired } from "@/services/auth/actions";

export default async function CreateBlankPage() {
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

  // 빈 스토리 생성 후 에디터로 리다이렉트
  const result = await createStory({
    title: buildPersonalizedTitle(profile, localeKey),
    mode: "blank",
    theme: getDefaultTheme(),
    cover: buildPersonalizedCover(profile, localeKey),
    blocks: [createPersonalizedChapterBlock(profile, localeKey)],
  });

  if (result.error || !result.data) {
    return redirect(`/${locale}/create`);
  }

  return redirect(`/${locale}/editor/${result.data.id}`);
}
