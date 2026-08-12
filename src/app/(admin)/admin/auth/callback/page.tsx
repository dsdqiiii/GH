"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/browser"
import { createSupabaseClient } from "@/lib/supabase/client";

export default function AuthCallbackPage() {
  const router = useRouter();

  useEffect(() => {

    const supabaseSSR = createSupabaseClient();      // @supabase/ssr, untuk set cookie

    const { data: { subscription } } = supabaseBrowser.auth.onAuthStateChange(async (event, session) => {
     
      if (session) {
        subscription.unsubscribe();
        // Set session ke SSR client supaya cookie tersimpan
        await supabaseSSR.auth.setSession({
          access_token: session.access_token,
          refresh_token: session.refresh_token,
        });
        router.replace("/auth/setup-password");
      }
    });

    return () => subscription.unsubscribe();
  }, [router]);

  return <p>Memproses autentikasi...</p>;
}