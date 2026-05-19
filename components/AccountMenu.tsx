"use client";

import Image from "next/image";
import Link from "next/link";
import { LogOut, Settings } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  profileDisplayName,
  profileInitials,
  type Profile,
} from "@/lib/profiles";
import { createClient } from "@/lib/supabase/client";

type AccountMenuProps = {
  email: string;
  profile: Pick<Profile, "display_name" | "favorite_artist" | "avatar_url"> | null;
};

export function AccountMenu({ email, profile }: AccountMenuProps) {
  const router = useRouter();
  const name = profileDisplayName(profile, email);
  const initials = profileInitials(name);
  const avatarUrl = profile?.avatar_url;
  const favoriteArtist = profile?.favorite_artist?.trim();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <details className="dropdown dropdown-end">
      <summary className="btn btn-ghost btn-sm gap-2 min-h-11 focus-ring list-none max-w-[14rem]">
        <Link
          href="/profile"
          className="avatar placeholder shrink-0 rounded-full focus-ring"
          onClick={(e) => e.stopPropagation()}
          aria-label="Go to your profile"
        >
          <div className="w-8 h-8 rounded-full overflow-hidden bg-neutral text-neutral-content">
            {avatarUrl ? (
              <Image
                src={avatarUrl}
                alt=""
                width={32}
                height={32}
                className="object-cover w-full h-full"
                unoptimized
              />
            ) : (
              <span className="text-xs font-semibold flex items-center justify-center w-full h-full">
                {initials}
              </span>
            )}
          </div>
        </Link>
        <span className="truncate max-w-[8rem]">{name}</span>
      </summary>
      <ul className="dropdown-content menu bg-base-100 rounded-box z-20 w-64 p-2 shadow-lg border border-base-300/50 mt-1">
        <li className="menu-title px-3 py-2">
          <div className="flex items-center gap-3 w-full">
            <div className="avatar placeholder shrink-0">
              <div className="w-10 h-10 rounded-full overflow-hidden bg-neutral text-neutral-content">
                {avatarUrl ? (
                  <Image
                    src={avatarUrl}
                    alt=""
                    width={40}
                    height={40}
                    className="object-cover w-full h-full"
                    unoptimized
                  />
                ) : (
                  <span className="text-sm font-semibold flex items-center justify-center w-full h-full">
                    {initials}
                  </span>
                )}
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-medium truncate normal-case">{name}</p>
              <p className="text-xs opacity-60 truncate normal-case font-normal">{email}</p>
              {favoriteArtist && (
                <p className="text-xs text-primary truncate normal-case font-normal mt-0.5">
                  ♪ {favoriteArtist}
                </p>
              )}
            </div>
          </div>
        </li>
        <li>
          <Link href="/profile" className="gap-2 min-h-11">
            <Settings className="h-4 w-4" aria-hidden />
            Edit profile
          </Link>
        </li>
        <li>
          <button type="button" onClick={handleLogout} className="gap-2 min-h-11">
            <LogOut className="h-4 w-4" aria-hidden />
            Log out
          </button>
        </li>
      </ul>
    </details>
  );
}
