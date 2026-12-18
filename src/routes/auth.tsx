import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { LogoMark } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { useSessionUser } from "@/hooks/use-session";
import { lovable } from "@/integrations/lovable";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Staff Sign In | Everest Hair Salon" },
      { name: "description", content: "Sign in for Everest Hair Salon staff to manage booking requests and messages." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Staff Sign In | Everest Hair Salon" },
      { property: "og:description", content: "Sign in for salon staff." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

function GoogleLogo() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true" style={{ width: 18, height: 18 }}>
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
    </svg>
  );
}

function AuthPage() {
  const user = useSessionUser();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user) void navigate({ to: "/admin", replace: true });
  }, [user, navigate]);

  async function signIn(provider: "google" | "lovable") {
    setBusy(true);
    const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: `${window.location.origin}/auth` });
    if (result.redirected) return;
    setBusy(false);
    if (result.error) toast.error("Sign-in didn't complete. Please try again.");
  }

  return (
    <div className="container-page flex min-h-[70vh] items-center justify-center py-16">
      <div className="w-full max-w-sm rounded-xl border border-border bg-card p-8 text-center shadow-soft">
        <LogoMark className="mx-auto size-12" />
        <h1 className="mt-5 text-3xl font-semibold">Staff sign in</h1>
        <p className="mt-2 text-sm text-muted-foreground">Manage booking requests and messages.</p>
        <div className="mt-7 space-y-3">
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() => void signIn("google")}
            className="h-11 w-full gap-2.5 px-3 text-sm font-medium"
            style={{ backgroundColor: "#FFFFFF", borderColor: "#747775", color: "#1F1F1F" }}
          >
            <GoogleLogo />
            Continue with Google
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() => void signIn("lovable")}
            className="h-11 w-full gap-2.5 px-3 text-sm font-medium"
          >
            <LovableMark className="size-[18px]" />
            Continue with Lovable
          </Button>
        </div>
      </div>
    </div>
  );
}
