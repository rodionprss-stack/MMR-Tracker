import { NextResponse } from "next/server";
export async function GET() {
  return NextResponse.json({ error: "Steam OpenID будет включён после настройки публичного домена и Supabase Auth." }, { status: 501 });
}
