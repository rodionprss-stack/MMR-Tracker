import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    // TODO: derive user_id from verified auth session; never accept it from the client.
    const required = ["hero_name", "kills", "deaths", "assists", "won", "played_at"];
    if (required.some(k => body[k] === undefined || body[k] === "")) return NextResponse.json({ error: "Заполни обязательные поля матча." }, { status: 400 });
    return NextResponse.json({ error: "Сначала настрой Supabase Auth и профиль пользователя." }, { status: 401 });
  } catch { return NextResponse.json({ error: "Некорректный запрос." }, { status: 400 }); }
}
