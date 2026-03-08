export interface OptionalProfile {
  fullName?: string | null;
  gender?: string | null;
  age?: number | null;
  mbti?: string | null;
}

export const MBTI_OPTIONS = [
  "INTJ",
  "INTP",
  "ENTJ",
  "ENTP",
  "INFJ",
  "INFP",
  "ENFJ",
  "ENFP",
  "ISTJ",
  "ISFJ",
  "ESTJ",
  "ESFJ",
  "ISTP",
  "ISFP",
  "ESTP",
  "ESFP",
] as const;

function cleanText(value?: string | null): string | null {
  if (!value) return null;
  const cleaned = value.trim();
  return cleaned.length > 0 ? cleaned : null;
}

export function normalizeOptionalProfile(
  profile: OptionalProfile
): Required<OptionalProfile> {
  const normalizedMbti = cleanText(profile.mbti)?.toUpperCase() ?? null;
  const parsedAge =
    typeof profile.age === "number" && Number.isFinite(profile.age)
      ? Math.max(0, Math.floor(profile.age))
      : null;

  return {
    fullName: cleanText(profile.fullName),
    gender: cleanText(profile.gender),
    age: parsedAge,
    mbti: normalizedMbti,
  };
}

export function isOnboardingCompleted(
  userMetadata: Record<string, unknown> | null | undefined
): boolean {
  return userMetadata?.onboarding_completed === true;
}

export function buildAiProfileContext(profile: OptionalProfile): string {
  const normalized = normalizeOptionalProfile(profile);
  const rows: string[] = [];

  if (normalized.fullName) rows.push(`- Name: ${normalized.fullName}`);
  if (normalized.gender) rows.push(`- Gender: ${normalized.gender}`);
  if (normalized.age !== null) rows.push(`- Age: ${normalized.age}`);
  if (normalized.mbti) rows.push(`- MBTI: ${normalized.mbti}`);

  if (rows.length === 0) return "";

  return [
    "User profile context (optional; use only to personalize tone/wording):",
    ...rows,
    "Do not make assumptions beyond this data.",
  ].join("\n");
}

export function buildProfilePromptPrefix(profile: OptionalProfile): string {
  const normalized = normalizeOptionalProfile(profile);
  const parts: string[] = [];

  if (normalized.fullName) parts.push(`name: ${normalized.fullName}`);
  if (normalized.gender) parts.push(`gender: ${normalized.gender}`);
  if (normalized.age !== null) parts.push(`age: ${normalized.age}`);
  if (normalized.mbti) parts.push(`MBTI: ${normalized.mbti}`);

  if (parts.length === 0) return "";
  return `Personalization context: ${parts.join(", ")}.`;
}
