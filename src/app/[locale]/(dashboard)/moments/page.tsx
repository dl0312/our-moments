import { createClient } from "@/utils/supabase/server";
import { DashboardSidebar } from "@/components/features/dashboard/DashboardSidebar";
import { Sparkles } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Separator } from "@/components/ui/separator";
import { checkIsAdmin } from "@/services/auth/admin";
import { ScrollAnimation } from "@/components/ui/animated/ScrollAnimation";
import { StoryList } from "@/components/features/dashboard/StoryList";
import { cookies } from "next/headers";

export default async function MomentsPage() {
  const t = await getTranslations("Dashboard");
  const cookieStore = await cookies();
  const isDemo = cookieStore.get("demo_mode")?.value === "true";

  let user = null;
  let isAdmin = false;

  if (isDemo) {
    user = { id: "demo-user", email: "demo@fireship.io" };
    isAdmin = true;
  } else {
    const supabase = await createClient();
    const {
      data: { user: supabaseUser },
    } = await supabase.auth.getUser();

    if (!supabaseUser) {
      const { redirect } = await import("next/navigation");
      return redirect("/login");
    }

    user = supabaseUser;
    isAdmin = await checkIsAdmin(user.email);
  }

  return (
    <DashboardSidebar isAdmin={isAdmin}>
      <div className="space-y-8 max-w-6xl mx-auto">
        <ScrollAnimation animation="slide-up" duration={0.6}>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-base-content to-base-content/60 bg-clip-text text-transparent">
                {t("title")}
              </h1>
              <p className="text-base-content/70 mt-1 text-lg">
                {t("welcome", { name: user?.email?.split("@")[0] || "User" })}
              </p>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-base-content/50">
              <Sparkles className="h-4 w-4" />
            </div>
          </div>
        </ScrollAnimation>

        <Separator className="my-6 bg-gradient-to-r from-transparent via-base-300 to-transparent" />

        <ScrollAnimation animation="slide-up" delay={0.05}>
          <StoryList />
        </ScrollAnimation>
      </div>
    </DashboardSidebar>
  );
}
