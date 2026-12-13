import { NextRequest, NextResponse } from "next/server";
import { createPaymentForOrder, getDb, triggerThankYouForOrder } from "@/lib/store";
import { Order, OrderStatus } from "@/types";

export async function GET() {
  const db = getDb();
  return NextResponse.json({ ok: true, orders: db.orders });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const db = getDb();
    const orderNumber = db.nextOrderNumber++;

    const items = Array.isArray(body.items) ? body.items : [];
    const subtotal = items.reduce(
      (acc: number, item: { quantity: number; unit_price: number }) =>
        acc + Number(item.quantity || 1) * Number(item.unit_price || 0),
      0
    );
    const deliveryFee = Number(body.delivery_fee || 0);
    const total = subtotal + deliveryFee;

    const paymentMode = body.payment_mode || db.settings.preferred_payment_mode;
    const newOrder: Order = {
      id: `ord-${orderNumber}`,
      order_number: orderNumber,
      customer_name: body.customer_name || "Cliente Balcão",
      customer_phone: String(body.customer_phone || "5511999990000").replace(/\D/g, ""),
      customer_address: body.customer_address || "Retirada no Balcão",
      neighborhood: body.neighborhood || "Centro",
      fulfillment_type: body.fulfillment_type || "delivery",
      status: body.status || "novo",
      source: body.source || "manual",
      items: items.map((it: { menu_item_id?: string; name: string; quantity: number; unit_price: number }, idx: number) => ({
        id: `oi-${orderNumber}-${idx}`,
        menu_item_id: it.menu_item_id,
        name: it.name,
        quantity: Number(it.quantity || 1),
        unit_price: Number(it.unit_price || 0),
        total_price: Number(it.quantity || 1) * Number(it.unit_price || 0)
      })),
      subtotal,
      delivery_fee: deliveryFee,
      total,
      payment_mode: paymentMode,
      payment_method: body.payment_method || (paymentMode === "maneira_1_gateway" ? "pix_dinamico" : "pix_estatico"),
      payment_status: "pendente",
      change_for: body.change_for ? Number(body.change_for) : null,
      notes: body.notes || "",
      thank_you_sent: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    db.orders.unshift(newOrder);
    const payment = createPaymentForOrder(newOrder, paymentMode);

    if (newOrder.fulfillment_type === "delivery") {
      db.deliveries.unshift({
        id: `del-${orderNumber}`,
        order_id: newOrder.id,
        order_number: orderNumber,
        customer_name: newOrder.customer_name,
        customer_phone: newOrder.customer_phone,
        customer_address: newOrder.customer_address,
        neighborhood: newOrder.neighborhood,
        items_summary: newOrder.items.map((i) => `${i.quantity}x ${i.name}`).join(", "),
        notes: newOrder.notes,
        amount_to_collect: newOrder.total,
        payment_status: "pendente",
        payment_method: newOrder.payment_method,
        change_for: newOrder.change_for,
        status: "aguardando_atribuicao"
      });
    }

    return NextResponse.json({ ok: true, order: newOrder, payment });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Erro ao criar pedido" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const db = getDb();
    const order = db.orders.find((o) => o.id === body.id);

    if (!order) {
      return NextResponse.json({ ok: false, error: "Pedido não encontrado" }, { status: 404 });
    }

    if (body.status) {
      order.status = body.status as OrderStatus;
    }
    if (body.payment_status) {
      order.payment_status = body.payment_status;
      const pay = db.payments.find((p) => p.order_id === order.id);
      if (pay) {
        pay.status = body.payment_status;
        if (body.payment_status === "pago") pay.paid_at = new Date().toISOString();
      }
      const del = db.deliveries.find((d) => d.order_id === order.id);
      if (del) {
        del.payment_status = body.payment_status;
        if (body.payment_status === "pago") del.amount_to_collect = 0;
      }
    }
    if (body.driver_id !== undefined) {
      const driver = db.drivers.find((d) => d.id === body.driver_id);
      order.driver_id = driver?.id || null;
      order.driver_name = driver?.name || null;
      const del = db.deliveries.find((d) => d.order_id === order.id);
      if (del && driver) {
        del.driver_id = driver.id;
        del.driver_name = driver.name;
        del.status = "atribuido";
        del.assigned_at = new Date().toISOString();
      }
    }

    order.updated_at = new Date().toISOString();

    if (order.status === "entregue") {
      triggerThankYouForOrder(order, "automatico");
    }

    return NextResponse.json({ ok: true, order });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Erro ao atualizar pedido" },
      { status: 500 }
    );
  }
}
