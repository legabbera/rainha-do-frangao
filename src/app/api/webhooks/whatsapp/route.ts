import { NextRequest, NextResponse } from "next/server";
import { runWhatsAppAgent } from "@/lib/ai-agent";
import { sendWhatsAppMessage } from "@/lib/whatsapp";

// Verificação de Webhook (Meta Cloud API / provedores compatíveis)
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");
  const expectedToken = process.env.WHATSAPP_WEBHOOK_TOKEN || "rainha-webhook-secret-2026";

  if (mode === "subscribe" && token === expectedToken && challenge) {
    return new NextResponse(challenge, { status: 200 });
  }

  return NextResponse.json({
    ok: true,
    service: "Rainha do Frangão WhatsApp Webhook",
    endpoint: "/api/webhooks/whatsapp"
  });
}

// Recebimento de mensagens (Evolution API, Z-API, Meta Cloud ou formato genérico)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Extração flexível para diferentes provedores de WhatsApp
    let phone = "";
    let customerName = "Cliente WhatsApp";
    let messageText = "";
    let messageType: "text" | "audio" = "text";

    // Formato Evolution API
    if (body?.data?.key?.remoteJid) {
      phone = String(body.data.key.remoteJid).replace(/@.*/, "");
      customerName = body.data.pushName || customerName;
      if (body.data.message?.audioMessage) {
        messageType = "audio";
        messageText = "[Áudio recebido]";
      } else {
        messageText =
          body.data.message?.conversation ||
          body.data.message?.extendedTextMessage?.text ||
          "";
      }
    }
    // Formato Meta Cloud API
    else if (body?.entry?.[0]?.changes?.[0]?.value?.messages?.[0]) {
      const msg = body.entry[0].changes[0].value.messages[0];
      phone = msg.from || "";
      customerName = body.entry[0].changes[0].value.contacts?.[0]?.profile?.name || customerName;
      if (msg.type === "audio") {
        messageType = "audio";
        messageText = "[Áudio recebido]";
      } else {
        messageText = msg.text?.body || "";
      }
    }
    // Formato Genérico / Teste direto
    else {
      phone = body.phone || body.from || "5511999990000";
      customerName = body.customerName || body.name || customerName;
      messageType = body.messageType === "audio" ? "audio" : "text";
      messageText = body.message || body.text || "";
    }

    if (!messageText) {
      return NextResponse.json({ ok: true, ignored: true, reason: "Mensagem vazia ou evento de status" });
    }

    const result = await runWhatsAppAgent({
      phone,
      customerName,
      message: messageText,
      messageType
    });

    const delivery = await sendWhatsAppMessage({
      to: phone,
      text: result.reply,
      mediaUrl: result.mediaUrl
    });

    return NextResponse.json({
      ok: true,
      reply: result.reply,
      mediaUrl: result.mediaUrl,
      providerUsed: result.providerUsed,
      createdOrder: result.createdOrder,
      whatsappDispatch: delivery
    });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Erro no webhook WhatsApp" },
      { status: 500 }
    );
  }
}
