import { getDb } from "@/lib/store";

export interface OutboundWhatsAppPayload {
  to: string;
  text: string;
  mediaUrl?: string;
}

export async function sendWhatsAppMessage(payload: OutboundWhatsAppPayload) {
  const db = getDb();
  const apiUrl = db.settings.whatsapp_api_url || process.env.WHATSAPP_API_URL;
  const apiKey = process.env.WHATSAPP_API_KEY || "";
  const instance = db.settings.whatsapp_instance || process.env.WHATSAPP_INSTANCE || "rainha-do-frangao";

  if (!apiUrl) {
    return {
      sent: false,
      mode: "simulated_local",
      detail: "WHATSAPP_API_URL não configurada; mensagem registrada no histórico interno."
    };
  }

  try {
    const cleanPhone = payload.to.replace(/\D/g, "");
    const endpoint = payload.mediaUrl
      ? `${apiUrl.replace(/\/$/, "")}/message/sendMedia/${instance}`
      : `${apiUrl.replace(/\/$/, "")}/message/sendText/${instance}`;

    const body = payload.mediaUrl
      ? {
          number: cleanPhone,
          mediatype: "image",
          caption: payload.text,
          media: payload.mediaUrl
        }
      : {
          number: cleanPhone,
          text: payload.text
        };

    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: apiKey
      },
      body: JSON.stringify(body)
    });

    return {
      sent: res.ok,
      mode: db.settings.whatsapp_provider,
      status: res.status
    };
  } catch (error) {
    return {
      sent: false,
      mode: "error",
      detail: error instanceof Error ? error.message : "Erro ao enviar mensagem WhatsApp"
    };
  }
}
