import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-server";

// TODO: replace demo user lookup with verified server-side session from Supabase Auth.
export async function GET() {
  return NextResponse.json({ profile: null, matches: [] });
}
