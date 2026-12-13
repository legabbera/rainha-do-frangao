import { NextRequest, NextResponse } from "next/server";
import { runWhatsAppAgent } from "@/lib/ai-agent";
import { getDb } from "@/lib/store";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const phone = searchParams.get("phone")?.replace(/\D/g, "");
  const db = getDb();
  const messages = phone
    ? db.messages.filter((m) => m.customer_phone === phone)
    : db.messages.slice(0, 40);

  return NextResponse.json({ ok: true, messages, settings: db.settings });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { phone = "5511998887766", customerName = "Cliente Teste", message = "", messageType = "text" } = body;

    if (!message && messageType !== "audio") {
      return NextResponse.json({ ok: false, error: "Mensagem obrigatória" }, { status: 400 });
    }

    const result = await runWhatsAppAgent({
      phone,
      customerName,
      message: message || "[Áudio simulado]",
      messageType
    });

    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Erro no agente de IA" },
      { status: 500 }
    );
  }
}
