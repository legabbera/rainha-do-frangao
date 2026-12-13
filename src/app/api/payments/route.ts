import { NextRequest, NextResponse } from "next/server";
import { createPaymentForOrder, getDb, triggerThankYouForOrder } from "@/lib/store";

export async function GET() {
  const db = getDb();
  return NextResponse.json({
    ok: true,
    payments: db.payments,
    terminals: db.terminals,
    preferredMode: db.settings.preferred_payment_mode,
    settings: db.settings
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const db = getDb();

    if (body.action === "add_terminal") {
      const terminal = {
        id: `term-${Date.now()}`,
        name: body.name || "Nova Maquininha",
        provider: body.provider || "Mercado Pago Point",
        usage: (body.usage as "balcao" | "delivery" | "ambos") || "ambos",
        debit_fee: Number(body.debit_fee || 1.99),
        credit_fee: Number(body.credit_fee || 4.74),
        active: true
      };
      db.terminals.push(terminal);
      return NextResponse.json({ ok: true, terminal });
    }

    if (body.action === "toggle_terminal") {
      const t = db.terminals.find((x) => x.id === body.id);
      if (t) t.active = !t.active;
      return NextResponse.json({ ok: true, terminal: t });
    }

    if (body.action === "delete_terminal") {
      db.terminals = db.terminals.filter((x) => x.id !== body.id);
      return NextResponse.json({ ok: true });
    }

    const order = db.orders.find((o) => o.id === body.order_id);
    if (!order) {
      return NextResponse.json({ ok: false, error: "Pedido não encontrado" }, { status: 404 });
    }

    const payment = createPaymentForOrder(order, body.mode || db.settings.preferred_payment_mode);
    order.payment_mode = payment.mode;
    order.payment_method = payment.method;

    return NextResponse.json({ ok: true, payment });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Erro ao gerar cobrança" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const db = getDb();
    const payment = db.payments.find((p) => p.id === body.id);
    if (!payment) {
      return NextResponse.json({ ok: false, error: "Cobrança não encontrada" }, { status: 404 });
    }

    if (body.status) {
      payment.status = body.status;
      if (body.status === "pago") {
        payment.paid_at = new Date().toISOString();
      }
      const order = db.orders.find((o) => o.id === payment.order_id);
      if (order) {
        order.payment_status = body.status;
        if (body.status === "pago" && order.status === "aguardando_pagamento") {
          order.status = "em_preparo";
        }
        order.updated_at = new Date().toISOString();
        const del = db.deliveries.find((d) => d.order_id === order.id);
        if (del) {
          del.payment_status = body.status;
          if (body.status === "pago") del.amount_to_collect = 0;
        }
        if (body.status === "pago" && order.fulfillment_type === "pickup" && order.status === "entregue") {
          triggerThankYouForOrder(order, "automatico");
        }
      }
    }

    return NextResponse.json({ ok: true, payment });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Erro ao atualizar cobrança" },
      { status: 500 }
    );
  }
}
