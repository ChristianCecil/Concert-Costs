export type Profile = {
  id: string;
  display_name: string | null;
  favorite_artist: string | null;
  avatar_url: string | null;
  updated_at: string;
};

export function profileDisplayName(
  profile: Pick<Profile, "display_name"> | null,
  email: string
): string {
  const name = profile?.display_name?.trim();
  if (name) return name;
  return email.split("@")[0] ?? "User";
}

export function profileInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || "?";
}

export const AVATAR_MAX_BYTES = 2 * 1024 * 1024;
export const AVATAR_ACCEPT = "image/jpeg,image/png,image/webp,image/gif";
