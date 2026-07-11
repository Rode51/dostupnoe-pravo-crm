import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

async function notifyTelegramSubscribers(client: {
  name: string;
  phone: string;
  case_description?: string | null;
}) {
  try {
    const { data: subscribers, error } = await supabaseAdmin
      .from("telegram_subscribers")
      .select("chat_id");

    if (error) {
      console.error("Telegram: не удалось получить подписчиков:", error.message);
      return;
    }

    if (!subscribers || subscribers.length === 0) {
      return;
    }

    const token = process.env.TELEGRAM_BOT_TOKEN;
    if (!token) {
      console.error("Telegram: TELEGRAM_BOT_TOKEN не задан");
      return;
    }

    const text = [
      "Новый клиент",
      `Имя: ${client.name}`,
      `Телефон: ${client.phone}`,
      client.case_description ? `Дело: ${client.case_description}` : null,
    ]
      .filter(Boolean)
      .join("\n");

    await Promise.all(
      subscribers.map(async ({ chat_id }) => {
        try {
          const response = await fetch(
            `https://api.telegram.org/bot${token}/sendMessage`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ chat_id, text }),
            }
          );

          if (!response.ok) {
            const details = await response.text();
            console.error(
              `Telegram: sendMessage не удался для chat_id=${chat_id}:`,
              details
            );
          }
        } catch (err) {
          console.error(
            `Telegram: ошибка запроса для chat_id=${chat_id}:`,
            err
          );
        }
      })
    );
  } catch (err) {
    console.error("Telegram: неожиданная ошибка уведомления:", err);
  }
}

export async function GET() {
  try {
    const { data, error } = await supabaseAdmin.from("clients").select("*");

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(data);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, phone, case_description } = body;

    if (!name || !phone) {
      return NextResponse.json(
        { error: "name и phone обязательны" },
        { status: 400 }
      );
    }

    const { data, error } = await supabaseAdmin
      .from("clients")
      .insert({ name, phone, case_description })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    await notifyTelegramSubscribers(data);

    return NextResponse.json(data, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
