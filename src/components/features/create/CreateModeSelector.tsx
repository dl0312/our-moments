"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { Layout, Pencil, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const modes = [
  {
    id: "template" as const,
    icon: Layout,
    href: "/templates",
    gradient: "from-violet-500 to-purple-600",
  },
  {
    id: "blank" as const,
    icon: Pencil,
    href: "/create/blank",
    gradient: "from-blue-500 to-cyan-500",
  },
  {
    id: "ai" as const,
    icon: Sparkles,
    href: "/create/ai",
    gradient: "from-amber-500 to-orange-500",
  },
];

export function CreateModeSelector() {
  const t = useTranslations("Create");
  const router = useRouter();

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {modes.map((mode) => (
        <button
          key={mode.id}
          onClick={() => router.push(mode.href)}
          className={cn(
            "group relative flex flex-col items-center gap-4 p-8 rounded-2xl border-2 border-base-300 bg-base-100 transition-all duration-300 cursor-pointer",
            "hover:border-primary/30 hover:shadow-xl hover:-translate-y-1",
          )}
        >
          <div
            className={cn(
              "h-16 w-16 rounded-2xl bg-gradient-to-br flex items-center justify-center text-white shadow-lg",
              mode.gradient
            )}
          >
            <mode.icon className="h-8 w-8" />
          </div>
          <div className="text-center">
            <h3 className="text-lg font-semibold mb-1">
              {t(`${mode.id}.title`)}
            </h3>
            <p className="text-sm text-base-content/60">
              {t(`${mode.id}.description`)}
            </p>
          </div>
        </button>
      ))}
    </div>
  );
}
