import { getTranslations } from "next-intl/server";
import { DashboardSidebar } from "@/components/features/dashboard/DashboardSidebar";
import { CreateModeSelector } from "@/components/features/create/CreateModeSelector";
import { createClient } from "@/utils/supabase/server";
import { checkIsAdmin } from "@/services/auth/admin";

export default async function CreatePage() {
  const t = await getTranslations("Create");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const { redirect } = await import("next/navigation");
    return redirect("/login");
  }

  const isAdmin = await checkIsAdmin(user.email);

  return (
    <DashboardSidebar isAdmin={isAdmin}>
      <div className="max-w-4xl mx-auto py-8 px-4">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold mb-3">{t("title")}</h1>
          <p className="text-base-content/60 text-lg">{t("subtitle")}</p>
        </div>
        <CreateModeSelector />
      </div>
    </DashboardSidebar>
  );
}
