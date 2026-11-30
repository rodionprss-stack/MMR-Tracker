import { NextRequest, NextResponse } from "next/server";

// Steam OpenID must be completed server-side and tied to the signed-in Supabase user.
// This endpoint intentionally does not trust a Steam ID supplied by the browser as proof of ownership.
export async function POST(_req: NextRequest) {
  return NextResponse.json({ error: "Steam OpenID ещё не настроен. Для production потребуется настроить callback и домен сайта." }, { status: 501 });
}
