import { NextResponse } from "next/server";

import { createClient as createSupabaseServerClient } from "@/shared/services/supabase/server";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const next = requestUrl.searchParams.get("next") ?? "/";

  if (code) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.exchangeCodeForSession(code);
  }

  const safeNextPath = next.startsWith("/") ? next : "/";
  return NextResponse.redirect(new URL(safeNextPath, requestUrl.origin));
}
