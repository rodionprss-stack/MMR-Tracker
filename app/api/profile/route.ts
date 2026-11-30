import { NextResponse } from "next/server";
export async function PATCH() {
  return NextResponse.json({ error: "Сначала настрой Supabase Auth." }, { status: 401 });
}
