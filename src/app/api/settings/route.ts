import { NextRequest, NextResponse } from "next/server";
import { getDb, triggerThankYouForOrder } from "@/lib/store";

export async function GET() {
  const db = getDb();
  return NextResponse.json({
    ok: true,
    settings: db.settings,
    thankYouLogs: db.thankYouLogs
  });
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const db = getDb();

    if (body.action === "send_thank_you") {
      const order = db.orders.find((o) => o.id === body.order_id);
      if (!order) {
        return NextResponse.json({ ok: false, error: "Pedido não encontrado" }, { status: 404 });
      }
      const log = triggerThankYouForOrder(order, "manual");
      return NextResponse.json({ ok: true, log });
    }

    if (body.action === "save_feedback") {
      const log = db.thankYouLogs.find((l) => l.id === body.id);
      if (!log) return NextResponse.json({ ok: false, error: "Registro não encontrado" }, { status: 404 });
      log.rating = Number(body.rating || 5);
      log.feedback = body.feedback || "";
      return NextResponse.json({ ok: true, log });
    }

    Object.assign(db.settings, {
      store_name: body.store_name ?? db.settings.store_name,
      ai_provider: body.ai_provider ?? db.settings.ai_provider,
      ai_model: body.ai_model ?? db.settings.ai_model,
      ai_max_tokens: body.ai_max_tokens !== undefined ? Number(body.ai_max_tokens) : db.settings.ai_max_tokens,
      whatsapp_provider: body.whatsapp_provider ?? db.settings.whatsapp_provider,
      whatsapp_api_url: body.whatsapp_api_url ?? db.settings.whatsapp_api_url,
      whatsapp_instance: body.whatsapp_instance ?? db.settings.whatsapp_instance,
      whatsapp_connected:
        body.whatsapp_connected !== undefined ? Boolean(body.whatsapp_connected) : db.settings.whatsapp_connected,
      preferred_payment_mode: body.preferred_payment_mode ?? db.settings.preferred_payment_mode,
      gateway_provider: body.gateway_provider ?? db.settings.gateway_provider,
      static_pix_key: body.static_pix_key ?? db.settings.static_pix_key,
      static_pix_receiver: body.static_pix_receiver ?? db.settings.static_pix_receiver,
      thank_you_auto_trigger:
        body.thank_you_auto_trigger !== undefined
          ? Boolean(body.thank_you_auto_trigger)
          : db.settings.thank_you_auto_trigger,
      thank_you_template: body.thank_you_template ?? db.settings.thank_you_template
    });

    return NextResponse.json({ ok: true, settings: db.settings });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Erro ao salvar configurações" },
      { status: 500 }
    );
  }
}
