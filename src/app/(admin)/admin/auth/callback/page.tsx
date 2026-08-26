"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { createSupabaseClient } from "@/lib/supabase/client";

export default function AuthCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    const supabaseSSR = createSupabaseClient();

    const { data: { subscription } } = supabaseBrowser.auth.onAuthStateChange(async (event, session) => {
      if (session) {
        subscription.unsubscribe();
        await supabaseSSR.auth.setSession({
          access_token: session.access_token,
          refresh_token: session.refresh_token,
        });
        router.replace("/admin/auth/setup-password");
      }
    });

    return () => subscription.unsubscribe();
  }, [router]);

  return <p>Memproses autentikasi...</p>;
}