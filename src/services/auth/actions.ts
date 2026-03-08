"use server";

import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { headers, cookies } from "next/headers";
import {
  normalizeOptionalProfile,
  type OptionalProfile,
  isOnboardingCompleted,
} from "@/lib/profile/optionalProfile";

/**
 * Initiates the Google OAuth flow.
 * It redirects the user to Google's login page.
 */
export async function loginWithGoogle() {
  const supabase = await createClient();
  const origin = (await headers()).get("origin");

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${origin}/auth/callback`,
    },
  });

  if (error) {
    console.error("Google Login Error:", error);
    // In a real app, you might return an error state
    return { error: error.message };
  }

  if (data.url) {
    redirect(data.url);
  }
}

/**
 * Sends a Magic Link (passwordless login) to the user's email.
 */
export async function loginWithMagicLink(email: string) {
  const supabase = await createClient();
  const origin = (await headers()).get("origin");

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      // Allows the user to be redirected to the dashboard after clicking the link
      emailRedirectTo: `${origin}/auth/callback`,
    },
  });

  if (error) {
    console.error("Magic Link Error:", error);
    return { error: error.message };
  }

  return { success: true };
}

/**
 * Signs out the current user and redirects to the home page.
 */
export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();

  // Clear demo cookie if exists
  const cookieStore = await cookies();
  cookieStore.delete("demo_mode");

  redirect("/");
}

/**
 * Enables Demo Mode for previewing the dashboard without login.
 */
export async function enableDemoMode() {
  const cookieStore = await cookies();
  cookieStore.set("demo_mode", "true", { path: "/" });
  redirect("/dashboard");
}

export async function getOptionalProfile(): Promise<OptionalProfile | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data } = await supabase
    .from("users")
    .select("full_name, gender, age, mbti")
    .eq("id", user.id)
    .maybeSingle();

  return normalizeOptionalProfile({
    fullName: data?.full_name ?? user.user_metadata?.full_name ?? null,
    gender: data?.gender ?? user.user_metadata?.gender ?? null,
    age:
      typeof data?.age === "number"
        ? data.age
        : typeof user.user_metadata?.age === "number"
          ? user.user_metadata.age
          : null,
    mbti: data?.mbti ?? user.user_metadata?.mbti ?? null,
  });
}

export async function saveOptionalProfile(profile: OptionalProfile) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  const normalized = normalizeOptionalProfile(profile);

  const { error: authError } = await supabase.auth.updateUser({
    data: {
      ...user.user_metadata,
      full_name: normalized.fullName,
      gender: normalized.gender,
      age: normalized.age,
      mbti: normalized.mbti,
      onboarding_completed: true,
    },
  });

  if (authError) {
    console.error("saveOptionalProfile auth metadata update error:", authError);
    return { error: authError.message };
  }

  // DB 저장은 best-effort로 처리합니다.
  // 마이그레이션/정책 미적용 환경에서도 온보딩 완료가 막히지 않도록 합니다.
  const { error: tableError } = await supabase.from("users").upsert(
    {
      id: user.id,
      email: user.email,
      full_name: normalized.fullName,
      gender: normalized.gender,
      age: normalized.age,
      mbti: normalized.mbti,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );

  if (tableError) {
    console.warn("saveOptionalProfile users upsert warning:", tableError.message);
  }

  return { success: true };
}

export async function skipOptionalProfile() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  const { error } = await supabase.auth.updateUser({
    data: {
      ...user.user_metadata,
      onboarding_completed: true,
    },
  });

  if (error) {
    console.error("skipOptionalProfile metadata update error:", error);
    return { error: error.message };
  }

  return { success: true };
}

export async function isOnboardingRequired() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return false;
  return !isOnboardingCompleted(user.user_metadata);
}
