import { NextResponse } from "next/server";
export async function DELETE() {
  return NextResponse.json({ error: "Удаление будет доступно после настройки авторизации." }, { status: 401 });
}
