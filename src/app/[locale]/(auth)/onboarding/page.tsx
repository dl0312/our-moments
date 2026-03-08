import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { createClient } from "@/utils/supabase/server";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sparkles, ShieldCheck, UserRound } from "lucide-react";
import {
  MBTI_OPTIONS,
  isOnboardingCompleted,
} from "@/lib/profile/optionalProfile";
import {
  getOptionalProfile,
  saveOptionalProfile,
  skipOptionalProfile,
} from "@/services/auth/actions";

interface Props {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ error?: string }>;
}

export default async function OnboardingPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { error } = await searchParams;
  const t = await getTranslations("Onboarding");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return redirect(`/${locale}/login`);
  }

  if (isOnboardingCompleted(user.user_metadata)) {
    return redirect(`/${locale}/dashboard`);
  }

  const profile = await getOptionalProfile();

  async function handleSubmit(formData: FormData) {
    "use server";

    const intent = formData.get("intent");

    if (intent === "skip") {
      const result = await skipOptionalProfile();
      if (result.error) {
        return redirect(`/${locale}/onboarding?error=save-failed`);
      }
      return redirect(`/${locale}/dashboard`);
    }

    const ageValue = String(formData.get("age") || "").trim();
    const parsedAge =
      ageValue.length > 0 && !Number.isNaN(Number(ageValue))
        ? Number(ageValue)
        : null;

    const result = await saveOptionalProfile({
      fullName: String(formData.get("fullName") || ""),
      gender: String(formData.get("gender") || ""),
      age: parsedAge,
      mbti: String(formData.get("mbti") || ""),
    });

    if (result.error) {
      return redirect(`/${locale}/onboarding?error=save-failed`);
    }

    return redirect(`/${locale}/dashboard`);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-base-200 p-4 sm:p-6">
      <Card className="w-full max-w-2xl border-base-300 shadow-xl">
        <CardHeader className="space-y-4 pb-2">
          <div className="flex items-center gap-2">
            <span className="badge badge-primary badge-sm rounded-full px-2">
              {t("badge")}
            </span>
            <span className="text-xs text-base-content/60">{t("optional")}</span>
          </div>

          <div className="space-y-2">
            <CardTitle className="text-2xl sm:text-3xl leading-tight">
              {t("title")}
            </CardTitle>
            <CardDescription className="text-sm sm:text-base text-base-content/70">
              {t("description")}
            </CardDescription>
          </div>

          <div className="rounded-xl border border-primary/20 bg-primary/5 p-3 sm:p-4">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-base-content">
                  {t("usageTitle")}
                </p>
                <p className="text-xs sm:text-sm text-base-content/70">
                  {t("usageNotice")}
                </p>
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {error === "save-failed" && (
            <div className="rounded-lg border border-error/30 bg-error/10 px-3 py-2 text-sm text-error">
              {t("saveError")}
            </div>
          )}
          <form action={handleSubmit} className="space-y-6">
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <UserRound className="h-4 w-4 text-base-content/60" />
                <h2 className="text-sm font-semibold text-base-content">
                  {t("sections.basic")}
                </h2>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="fullName">{t("fields.name.label")}</Label>
                  <Input
                    id="fullName"
                    name="fullName"
                    defaultValue={profile?.fullName ?? ""}
                    placeholder={t("fields.name.placeholder")}
                    className="h-10"
                  />
                  <p className="text-xs text-base-content/50">
                    {t("fields.name.helper")}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="gender">{t("fields.gender.label")}</Label>
                  <select
                    id="gender"
                    name="gender"
                    defaultValue={profile?.gender ?? ""}
                    className="select select-bordered w-full h-10"
                  >
                    <option value="">{t("fields.gender.placeholder")}</option>
                    <option value="female">{t("fields.gender.options.female")}</option>
                    <option value="male">{t("fields.gender.options.male")}</option>
                    <option value="non_binary">
                      {t("fields.gender.options.nonBinary")}
                    </option>
                    <option value="prefer_not_to_say">
                      {t("fields.gender.options.preferNotToSay")}
                    </option>
                  </select>
                  <p className="text-xs text-base-content/50">
                    {t("fields.gender.helper")}
                  </p>
                </div>
              </div>
            </section>

            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-base-content/60" />
                <h2 className="text-sm font-semibold text-base-content">
                  {t("sections.preference")}
                </h2>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="age">{t("fields.age.label")}</Label>
                  <Input
                    id="age"
                    name="age"
                    type="number"
                    min={0}
                    max={120}
                    defaultValue={profile?.age ?? ""}
                    placeholder={t("fields.age.placeholder")}
                    className="h-10"
                  />
                  <p className="text-xs text-base-content/50">
                    {t("fields.age.helper")}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="mbti">{t("fields.mbti.label")}</Label>
                  <select
                    id="mbti"
                    name="mbti"
                    defaultValue={profile?.mbti ?? ""}
                    className="select select-bordered w-full h-10"
                  >
                    <option value="">{t("fields.mbti.placeholder")}</option>
                    {MBTI_OPTIONS.map((mbti) => (
                      <option key={mbti} value={mbti}>
                        {mbti}
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-base-content/50">
                    {t("fields.mbti.helper")}
                  </p>
                </div>
              </div>
            </section>

            <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
              <Button
                type="submit"
                name="intent"
                value="skip"
                variant="ghost"
                className="w-full sm:w-auto"
              >
                {t("skip")}
              </Button>
              <Button
                type="submit"
                name="intent"
                value="save"
                className="w-full sm:w-auto"
              >
                {t("save")}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
