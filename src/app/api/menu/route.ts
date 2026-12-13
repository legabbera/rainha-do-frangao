import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/store";

export async function GET() {
  const db = getDb();
  return NextResponse.json({
    ok: true,
    items: db.menuItems,
    deliveryFees: db.deliveryFees
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const db = getDb();

    if (body.entity === "delivery_fee") {
      const fee = {
        id: `fee-${Date.now()}`,
        name: body.name || "Nova Taxa",
        fee_type: body.fee_type || "neighborhood",
        region_or_rule: body.region_or_rule || "",
        fee: Number(body.fee || 0),
        estimated_minutes: Number(body.estimated_minutes || 35),
        active: body.active !== false
      };
      db.deliveryFees.push(fee);
      return NextResponse.json({ ok: true, deliveryFee: fee });
    }

    const item = {
      id: `item-${Date.now()}`,
      name: body.name || "Novo Item",
      description: body.description || "",
      category: body.category || "Frangos Assados",
      price: Number(body.price || 0),
      image_url: body.image_url || "",
      available: body.available !== false,
      featured: Boolean(body.featured),
      sort_order: db.menuItems.length + 1
    };
    db.menuItems.push(item);
    return NextResponse.json({ ok: true, item });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Erro ao salvar item" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const db = getDb();

    if (body.entity === "delivery_fee") {
      const fee = db.deliveryFees.find((f) => f.id === body.id);
      if (!fee) return NextResponse.json({ ok: false, error: "Taxa não encontrada" }, { status: 404 });
      Object.assign(fee, {
        name: body.name ?? fee.name,
        fee_type: body.fee_type ?? fee.fee_type,
        region_or_rule: body.region_or_rule ?? fee.region_or_rule,
        fee: body.fee !== undefined ? Number(body.fee) : fee.fee,
        estimated_minutes: body.estimated_minutes !== undefined ? Number(body.estimated_minutes) : fee.estimated_minutes,
        active: body.active !== undefined ? Boolean(body.active) : fee.active
      });
      return NextResponse.json({ ok: true, deliveryFee: fee });
    }

    const item = db.menuItems.find((i) => i.id === body.id);
    if (!item) return NextResponse.json({ ok: false, error: "Item não encontrado" }, { status: 404 });
    Object.assign(item, {
      name: body.name ?? item.name,
      description: body.description ?? item.description,
      category: body.category ?? item.category,
      price: body.price !== undefined ? Number(body.price) : item.price,
      image_url: body.image_url !== undefined ? body.image_url : item.image_url,
      available: body.available !== undefined ? Boolean(body.available) : item.available,
      featured: body.featured !== undefined ? Boolean(body.featured) : item.featured
    });
    return NextResponse.json({ ok: true, item });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Erro ao atualizar item" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  const entity = searchParams.get("entity");
  const db = getDb();

  if (entity === "delivery_fee") {
    db.deliveryFees = db.deliveryFees.filter((f) => f.id !== id);
    return NextResponse.json({ ok: true });
  }

  db.menuItems = db.menuItems.filter((i) => i.id !== id);
  return NextResponse.json({ ok: true });
}
