import { NextRequest, NextResponse } from "next/server";
import { getDb, triggerThankYouForOrder } from "@/lib/store";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const driverId = searchParams.get("driverId");
  const db = getDb();

  const deliveries = driverId
    ? db.deliveries.filter((d) => d.driver_id === driverId || d.status === "aguardando_atribuicao")
    : db.deliveries;

  return NextResponse.json({
    ok: true,
    deliveries,
    drivers: db.drivers.map(({ password: _p, ...safe }) => safe)
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const db = getDb();

    // Login do entregador
    if (body.action === "login_driver") {
      const driver = db.drivers.find(
        (d) =>
          d.email.toLowerCase() === String(body.email || "").toLowerCase() &&
          d.password === String(body.password || "") &&
          d.active
      );
      if (!driver) {
        return NextResponse.json({ ok: false, error: "E-mail ou senha do entregador inválidos" }, { status: 401 });
      }
      const { password: _p, ...safeDriver } = driver;
      return NextResponse.json({ ok: true, driver: safeDriver });
    }

    // Cadastrar novo entregador
    const newDriver = {
      id: `drv-${Date.now()}`,
      name: body.name || "Novo Entregador",
      email: body.email || `entregador${Date.now()}@rainhadofrangao.com.br`,
      phone: String(body.phone || "").replace(/\D/g, ""),
      vehicle: body.vehicle || "Moto 160cc",
      password: body.password || "1234",
      active: true,
      deliveredToday: 0
    };
    db.drivers.push(newDriver);
    const { password: _p, ...safeDriver } = newDriver;
    return NextResponse.json({ ok: true, driver: safeDriver });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Erro na operação de delivery" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const db = getDb();
    const delivery = db.deliveries.find((d) => d.id === body.id);
    if (!delivery) {
      return NextResponse.json({ ok: false, error: "Entrega não encontrada" }, { status: 404 });
    }

    if (body.driver_id) {
      const driver = db.drivers.find((d) => d.id === body.driver_id);
      if (driver) {
        delivery.driver_id = driver.id;
        delivery.driver_name = driver.name;
        delivery.assigned_at = new Date().toISOString();
        if (delivery.status === "aguardando_atribuicao") {
          delivery.status = "atribuido";
        }
      }
    }

    if (body.action === "confirm_payment") {
      delivery.payment_status = "pago";
      delivery.amount_to_collect = 0;
      const order = db.orders.find((o) => o.id === delivery.order_id);
      if (order) {
        order.payment_status = "pago";
        order.updated_at = new Date().toISOString();
      }
      const pay = db.payments.find((p) => p.order_id === delivery.order_id);
      if (pay) {
        pay.status = "pago";
        pay.paid_at = new Date().toISOString();
      }
      return NextResponse.json({ ok: true, delivery });
    }

    if (body.status) {
      delivery.status = body.status;
      const order = db.orders.find((o) => o.id === delivery.order_id);

      if (body.status === "saiu_para_entrega") {
        delivery.dispatched_at = new Date().toISOString();
        if (order) {
          order.status = "em_entrega";
          order.driver_id = delivery.driver_id;
          order.driver_name = delivery.driver_name;
          order.updated_at = new Date().toISOString();
        }
      }

      if (body.status === "entregue") {
        delivery.delivered_at = new Date().toISOString();
        delivery.delivery_notes = body.delivery_notes || delivery.delivery_notes;
        const driver = db.drivers.find((d) => d.id === delivery.driver_id);
        if (driver) driver.deliveredToday += 1;

        if (order) {
          order.status = "entregue";
          order.payment_status = "pago";
          order.updated_at = new Date().toISOString();
          const pay = db.payments.find((p) => p.order_id === order.id);
          if (pay && pay.status !== "pago") {
            pay.status = "pago";
            pay.paid_at = new Date().toISOString();
          }
          triggerThankYouForOrder(order, "automatico");
        }
      }
    }

    return NextResponse.json({ ok: true, delivery });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Erro ao atualizar entrega" },
      { status: 500 }
    );
  }
}
