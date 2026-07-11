import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const text = body?.message?.text;
    const chatId = body?.message?.chat?.id;

    if (typeof text === "string" && text.trim() === "/start" && chatId) {
      const { error } = await supabaseAdmin
        .from("telegram_subscribers")
        .upsert({ chat_id: chatId }, { onConflict: "chat_id" });

      if (error) {
        console.error("Telegram webhook: не удалось сохранить подписчика:", error.message);
      }
    }
  } catch (err) {
    console.error("Telegram webhook: ошибка обработки апдейта:", err);
  }

  return NextResponse.json({ ok: true });
}
