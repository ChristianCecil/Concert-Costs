import { ProfileForm } from "@/components/ProfileForm";
import { PageHeader } from "@/components/PageHeader";
import { PageTransition } from "@/components/PageTransition";
import type { Profile } from "@/lib/profiles";
import { createClient } from "@/lib/supabase/server";

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data } = await supabase.from("profiles").select("*").maybeSingle();

  const profile = (data as Profile | null) ?? null;

  return (
    <PageTransition className="section-stack">
      <PageHeader
        title="Your profile"
        description="Add a photo, pick a display name, and share your favorite artist."
      />
      <ProfileForm email={user?.email ?? ""} initialProfile={profile} />
    </PageTransition>
  );
}
