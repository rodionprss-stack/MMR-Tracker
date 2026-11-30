import { NextResponse } from "next/server";

export async function POST() {
  // STRATZ/OpenDota calls belong on the server. Add verified Steam identity and API tokens
  // before enabling this route; never expose STRATZ_API_TOKEN in browser code.
  if (!process.env.STRATZ_API_TOKEN) return NextResponse.json({ error: "Не задан STRATZ_API_TOKEN." }, { status: 503 });
  return NextResponse.json({ error: "Импорт будет активирован после подключения Steam и миграции базы данных." }, { status: 501 });
}
