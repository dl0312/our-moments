import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { getLocale } from "next-intl/server";
import { getAIUsage } from "@/services/ai/usage";
import { isOnboardingRequired } from "@/services/auth/actions";
import { DashboardSidebar } from "@/components/features/dashboard/DashboardSidebar";
import { checkIsAdmin } from "@/services/auth/admin";
import { AIWizard } from "@/components/features/create/ai/AIWizard";

export default async function CreateAIPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return redirect("/login");

  const locale = await getLocale();
  const needOnboarding = await isOnboardingRequired();
  if (needOnboarding) {
    return redirect(`/${locale}/onboarding`);
  }

  const isAdmin = await checkIsAdmin(user.email);
  const usage = await getAIUsage(user.id);

  return (
    <DashboardSidebar isAdmin={isAdmin}>
      <div className="max-w-4xl mx-auto py-8 px-4">
        <AIWizard
          usage={{
            used: usage.used,
            limit: usage.limit,
            canGenerate: usage.canGenerate,
          }}
        />
      </div>
    </DashboardSidebar>
  );
}
