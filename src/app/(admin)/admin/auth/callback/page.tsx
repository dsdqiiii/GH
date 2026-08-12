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
      const hash = window.location.hash.substring(1);
      const params = new URLSearchParams(hash);

      const access_token = params.get("access_token");
      const refresh_token = params.get("refresh_token");

      if (!access_token || !refresh_token) {
        router.replace("/admin");
        return;
      }

      // Set session manual ke client browser
      const { data, error } = await supabaseBrowser.auth.setSession({
        access_token,
        refresh_token,
      });

      if (error || !data.session) {
        router.replace("/admin");
        return;
      }

      // Mirror ke cookie (SSR) supaya server-side bisa baca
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