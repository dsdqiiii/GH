"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { createSupabaseClient } from "@/lib/supabase/client";

export default function AuthCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    const supabaseSSR = createSupabaseClient();

    async function processCallback() {
      const params = new URLSearchParams(window.location.search);
      const code = params.get("code");

      if (!code) {
        router.replace("/admin/auth/login?error=invalid_invite_link");
        return;
      }

      const { data, error } = await supabaseBrowser.auth.exchangeCodeForSession(code);

      if (error || !data.session) {
        router.replace("/admin/auth/login?error=invalid_invite_link");
        return;
      }

      await supabaseSSR.auth.setSession({
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token,
      });

      router.replace("/admin/auth/setup-password");
    }

    processCallback();
  }, [router]);

  return <p>Memproses autentikasi...</p>;
}