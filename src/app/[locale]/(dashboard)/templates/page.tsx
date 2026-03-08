import { getTranslations } from "next-intl/server";
import { DashboardSidebar } from "@/components/features/dashboard/DashboardSidebar";
import { TemplateGrid } from "@/components/features/templates/TemplateGrid";
import { getTemplates } from "@/services/template/queries";
import { createClient } from "@/utils/supabase/server";
import { checkIsAdmin } from "@/services/auth/admin";

export default async function TemplatesPage() {
  const t = await getTranslations("Templates");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const { redirect } = await import("next/navigation");
    return redirect("/login");
  }

  const isAdmin = await checkIsAdmin(user.email);
  const templates = await getTemplates();

  return (
    <DashboardSidebar isAdmin={isAdmin}>
      <div className="max-w-6xl mx-auto py-8 px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">{t("title")}</h1>
          <p className="text-base-content/60">{t("subtitle")}</p>
        </div>
        <TemplateGrid templates={templates} />
      </div>
    </DashboardSidebar>
  );
}
