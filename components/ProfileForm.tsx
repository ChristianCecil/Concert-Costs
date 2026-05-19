"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Camera, Music2, UserRound } from "lucide-react";
import { toast } from "sonner";
import { TapButton } from "@/components/PageTransition";
import {
  AVATAR_ACCEPT,
  AVATAR_MAX_BYTES,
  profileDisplayName,
  profileInitials,
  type Profile,
} from "@/lib/profiles";
import { createClient } from "@/lib/supabase/client";

type ProfileFormProps = {
  email: string;
  initialProfile: Profile | null;
};

function avatarExtension(file: File): string {
  const map: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/gif": "gif",
  };
  return map[file.type] ?? "jpg";
}

export function ProfileForm({ email, initialProfile }: ProfileFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [displayName, setDisplayName] = useState(
    initialProfile?.display_name ?? ""
  );
  const [favoriteArtist, setFavoriteArtist] = useState(
    initialProfile?.favorite_artist ?? ""
  );
  const [avatarUrl, setAvatarUrl] = useState(initialProfile?.avatar_url ?? "");
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const preview = previewUrl ?? avatarUrl;
  const displayLabel = profileDisplayName(
    { display_name: displayName || null },
    email
  );
  const initials = profileInitials(displayLabel);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please choose a JPEG, PNG, WebP, or GIF image.");
      return;
    }
    if (file.size > AVATAR_MAX_BYTES) {
      toast.error("Image must be 2 MB or smaller.");
      return;
    }

    setPendingFile(file);
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl((prev) => {
      if (prev?.startsWith("blob:")) URL.revokeObjectURL(prev);
      return objectUrl;
    });
  }

  async function uploadAvatar(
    supabase: ReturnType<typeof createClient>,
    userId: string,
    file: File
  ): Promise<string | null> {
    const ext = avatarExtension(file);
    const path = `${userId}/avatar.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(path, file, { upsert: true, contentType: file.type });

    if (uploadError) {
      toast.error(uploadError.message);
      return null;
    }

    const { data } = supabase.storage.from("avatars").getPublicUrl(path);
    const url = new URL(data.publicUrl);
    url.searchParams.set("t", String(Date.now()));
    return url.toString();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      toast.error("You must be logged in to save your profile.");
      setSaving(false);
      return;
    }

    let nextAvatarUrl = avatarUrl || null;

    if (pendingFile) {
      const uploaded = await uploadAvatar(supabase, user.id, pendingFile);
      if (!uploaded) {
        setSaving(false);
        return;
      }
      nextAvatarUrl = uploaded;
    }

    const payload = {
      id: user.id,
      display_name: displayName.trim() || null,
      favorite_artist: favoriteArtist.trim() || null,
      avatar_url: nextAvatarUrl,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase.from("profiles").upsert(payload);

    setSaving(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    setAvatarUrl(nextAvatarUrl ?? "");
    setPendingFile(null);
    if (previewUrl?.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);

    toast.success("Profile saved!");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="app-card shadow-lg max-w-xl">
      <div className="card-body section-stack">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="relative">
            <div className="avatar">
              <div className="w-28 h-28 rounded-full ring ring-primary ring-offset-base-100 ring-offset-2 overflow-hidden bg-neutral">
                {preview ? (
                  <Image
                    src={preview}
                    alt=""
                    width={112}
                    height={112}
                    className="object-cover w-full h-full"
                    unoptimized
                  />
                ) : (
                  <span className="flex items-center justify-center w-full h-full text-neutral-content text-2xl font-semibold">
                    {initials}
                  </span>
                )}
              </div>
            </div>
            <button
              type="button"
              className="btn btn-circle btn-sm btn-primary absolute -bottom-1 -right-1 shadow-md focus-ring"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Change profile picture"
            >
              <Camera className="h-4 w-4" aria-hidden />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept={AVATAR_ACCEPT}
              className="sr-only"
              onChange={handleFileChange}
            />
          </div>

          <div className="text-center sm:text-left flex-1 min-w-0">
            <p className="text-sm text-base-content/60">{email}</p>
            <p className="text-xl font-semibold truncate">{displayLabel}</p>
            {favoriteArtist.trim() && (
              <p className="text-sm text-base-content/70 mt-1 flex items-center justify-center sm:justify-start gap-1.5">
                <Music2 className="h-4 w-4 shrink-0 text-primary" aria-hidden />
                <span className="truncate">Favorite: {favoriteArtist.trim()}</span>
              </p>
            )}
          </div>
        </div>

        <div className="divider my-0" />

        <div className="form-control w-full">
          <label className="label" htmlFor="display_name">
            <span className="label-text font-medium">Display name</span>
          </label>
          <label className="input input-bordered flex items-center gap-2 w-full focus-within:outline-none focus-within:ring-2 focus-within:ring-primary/30">
            <UserRound className="h-4 w-4 opacity-50 shrink-0" aria-hidden />
            <input
              id="display_name"
              type="text"
              className="grow min-h-11 bg-transparent"
              placeholder="How should we greet you?"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={80}
            />
          </label>
        </div>

        <div className="form-control w-full">
          <label className="label" htmlFor="favorite_artist">
            <span className="label-text font-medium">Favorite artist</span>
          </label>
          <label className="input input-bordered flex items-center gap-2 w-full focus-within:outline-none focus-within:ring-2 focus-within:ring-primary/30">
            <Music2 className="h-4 w-4 opacity-50 shrink-0" aria-hidden />
            <input
              id="favorite_artist"
              type="text"
              className="grow min-h-11 bg-transparent"
              placeholder="e.g. Taylor Swift, Phish, your local band…"
              value={favoriteArtist}
              onChange={(e) => setFavoriteArtist(e.target.value)}
              maxLength={120}
            />
          </label>
          <label className="label">
            <span className="label-text-alt text-base-content/60">
              Shown on your profile and in the account menu.
            </span>
          </label>
        </div>

        <p className="text-xs text-base-content/50">
          Profile photos: JPEG, PNG, WebP, or GIF, up to 2 MB.
        </p>

        <div className="card-actions justify-end pt-2">
          <TapButton
            type="submit"
            className="btn btn-primary min-h-11 px-8 focus-ring"
            disabled={saving}
          >
            {saving ? (
              <>
                <span className="loading loading-spinner loading-sm" />
                Saving…
              </>
            ) : (
              "Save profile"
            )}
          </TapButton>
        </div>
      </div>
    </form>
  );
}