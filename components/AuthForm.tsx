"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { friendlyAuthError } from "@/lib/auth-messages";
import { TapButton } from "@/components/PageTransition";

type Mode = "login" | "signup";

export function AuthForm() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const supabase = createClient();

    if (mode === "signup") {
      const { error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      setLoading(false);
      if (signUpError) {
        toast.error(friendlyAuthError(signUpError.message));
        return;
      }
      toast.success(
        "Account created! Check your email if confirmation is required, then log in."
      );
      setMode("login");
      return;
    }

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setLoading(false);
    if (signInError) {
      toast.error(friendlyAuthError(signInError.message));
      return;
    }
    toast.success("Welcome back!");
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="app-card shadow-xl w-full max-w-md">
      <div className="card-body">
        <div role="tablist" className="tabs tabs-lifted mb-2">
          <button
            type="button"
            role="tab"
            className={`tab flex-1 min-h-11 focus-ring ${mode === "login" ? "tab-active" : ""}`}
            onClick={() => setMode("login")}
          >
            Log in
          </button>
          <button
            type="button"
            role="tab"
            className={`tab flex-1 min-h-11 focus-ring ${mode === "signup" ? "tab-active" : ""}`}
            onClick={() => setMode("signup")}
          >
            Sign up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-[5.5rem_1fr] items-center gap-x-3 gap-y-4">
            <label htmlFor="email" className="label-text font-medium">
              Email
            </label>
            <input
              id="email"
              type="email"
              className="input input-bordered input-md w-full focus-ring"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />

            <label htmlFor="password" className="label-text font-medium">
              Password
            </label>
            <label className="input input-bordered input-md w-full flex items-center gap-2 focus-ring">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                className="grow min-h-0 border-0 bg-transparent focus:outline-none"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                autoComplete={
                  mode === "signup" ? "new-password" : "current-password"
                }
              />
              <button
                type="button"
                className="btn btn-ghost btn-xs btn-square focus-ring"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </label>
          </div>

          <TapButton
            type="submit"
            className="btn btn-primary w-full min-h-11"
            disabled={loading}
          >
            {loading && (
              <span className="loading loading-spinner loading-sm" />
            )}
            {loading
              ? "Please wait…"
              : mode === "login"
                ? "Log in"
                : "Create account"}
          </TapButton>
        </form>
      </div>
    </div>
  );
}
