"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { DeliveryFee, DriverProfile, MenuItem, Order, OrderStatus } from "@/types";
import {
  ArrowRight,
  Copy,
  CreditCard,
  Plus,
  Printer,
  Truck,
  X
} from "lucide-react";

const STATUS_FLOW: OrderStatus[] = [
  "novo",
  "aguardando_pagamento",
  "em_preparo",
  "em_entrega",
  "entregue"
];

const STATUS_BADGE: Record<OrderStatus, { label: string; cls: string }> = {
  novo: { label: "Novo", cls: "bg-sky-500/15 text-sky-300 border-sky-500/30" },
  aguardando_pagamento: { label: "Aguard. Pgto", cls: "bg-orange-500/15 text-orange-300 border-orange-500/30" },
  em_preparo: { label: "Em Preparo", cls: "bg-amber-500/15 text-amber-300 border-amber-500/30" },
  em_entrega: { label: "Em Entrega", cls: "bg-purple-500/15 text-purple-300 border-purple-500/30" },
  entregue: { label: "Entregue", cls: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30" },
  cancelado: { label: "Cancelado", cls: "bg-red-500/15 text-red-300 border-red-500/30" }
};

export default function PedidosPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [fees, setFees] = useState<DeliveryFee[]>([]);
  const [drivers, setDrivers] = useState<Omit<DriverProfile, "password">[]>([]);
  const [filter, setFilter] = useState<string>("todos");
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState("");

  // Novo pedido manual
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [selectedItemId, setSelectedItemId] = useState("");
  const [selectedFeeId, setSelectedFeeId] = useState("");
  const [notes, setNotes] = useState("");

  async function loadAll() {
    const [oRes, mRes, dRes] = await Promise.all([
      fetch("/api/orders").then((r) => r.json()),
      fetch("/api/menu").then((r) => r.json()),
      fetch("/api/deliveries").then((r) => r.json())
    ]);
    setOrders(oRes.orders || []);
    setMenu(mRes.items || []);
    setFees(mRes.deliveryFees || []);
    setDrivers(dRes.drivers || []);
    if (!selectedItemId && mRes.items?.[0]) setSelectedItemId(mRes.items[0].id);
    if (!selectedFeeId && mRes.deliveryFees?.[0]) setSelectedFeeId(mRes.deliveryFees[0].id);
  }

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  }

  async function advanceOrder(order: Order) {
    const idx = STATUS_FLOW.indexOf(order.status);
    if (idx === -1 || idx >= STATUS_FLOW.length - 1) return;
    const nextStatus = STATUS_FLOW[idx + 1];
    await fetch("/api/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: order.id, status: nextStatus })
    });
    notify(`Pedido #${order.order_number} movido para ${STATUS_BADGE[nextStatus].label}`);
    loadAll();
  }

  async function assignDriver(orderId: string, driverId: string) {
    await fetch("/api/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: orderId, driver_id: driverId, status: "em_entrega" })
    });
    notify("Entregador atribuído e pedido despachado!");
    loadAll();
  }

  async function sendCharge(orderId: string) {
    await fetch("/api/payments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order_id: orderId })
    });
    notify("Cobrança Pix gerada e registrada para envio no WhatsApp!");
    loadAll();
  }

  function copySummary(order: Order) {
    const text =
      `👑 RAINHA DO FRANGÃO — Pedido #${order.order_number}\n` +
      `Cliente: ${order.customer_name} (${order.customer_phone})\n` +
      `Endereço: ${order.customer_address} - ${order.neighborhood}\n` +
      `Itens:\n${order.items.map((i) => `- ${i.quantity}x ${i.name} (R$ ${i.total_price.toFixed(2)})`).join("\n")}\n` +
      `Taxa: R$ ${order.delivery_fee.toFixed(2)} | Total: R$ ${order.total.toFixed(2)}\n` +
      `Pagamento: ${order.payment_status.toUpperCase()} (${order.payment_method})`;
    navigator.clipboard.writeText(text);
    notify(`Resumo do pedido #${order.order_number} copiado!`);
  }

  async function handleCreateManual(e: React.FormEvent) {
    e.preventDefault();
    const item = menu.find((m) => m.id === selectedItemId);
    const fee = fees.find((f) => f.id === selectedFeeId);
    if (!item) return;

    await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customer_name: customerName || "Cliente Balcão",
        customer_phone: customerPhone || "5511999990000",
        customer_address: fee?.fee_type === "pickup" ? "Retirada no Balcão" : customerAddress || "Endereço a confirmar",
        neighborhood: fee?.name || "Centro",
        fulfillment_type: fee?.fee_type === "pickup" ? "pickup" : "delivery",
        delivery_fee: fee?.fee || 0,
        items: [{ menu_item_id: item.id, name: item.name, quantity: 1, unit_price: item.price }],
        notes,
        source: "manual"
      })
    });
    setModalOpen(false);
    setCustomerName("");
    setCustomerPhone("");
    setCustomerAddress("");
    setNotes("");
    notify("Pedido manual criado com sucesso!");
    loadAll();
  }

  const filtered = filter === "todos" ? orders : orders.filter((o) => o.status === filter);

  return (
    <AppShell
      title="Pedidos"
      subtitle="Gestão de pedidos do WhatsApp IA e balcão com despacho rápido para entregadores"
    >
      {toast && (
        <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-4 py-2.5 text-sm text-emerald-200">
          {toast}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex flex-wrap gap-2">
          {["todos", ...STATUS_FLOW].map((st) => (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition ${
                filter === st
                  ? "bg-amber-500 text-stone-950 border-amber-400"
                  : "bg-[#1E1815] text-stone-300 border-amber-500/15 hover:border-amber-500/40"
              }`}
            >
              {st === "todos" ? `Todos (${orders.length})` : STATUS_BADGE[st as OrderStatus].label}
            </button>
          ))}
        </div>

        <button onClick={() => setModalOpen(true)} className="btn-gold text-xs">
          <Plus className="h-4 w-4" />
          Novo Pedido Manual
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.map((order) => {
          const badge = STATUS_BADGE[order.status];
          return (
            <div key={order.id} className="card-royal p-5 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-amber-400">#{order.order_number}</span>
                    <span className={`text-[11px] px-2.5 py-0.5 rounded-full border ${badge.cls}`}>
                      {badge.label}
                    </span>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/5 text-stone-300">
                      {order.source === "whatsapp_ia" ? "WhatsApp IA" : "Manual"}
                    </span>
                  </div>
                  <h3 className="font-semibold text-amber-100 mt-1">{order.customer_name}</h3>
                  <p className="text-xs text-stone-400">
                    {order.customer_phone} • {order.customer_address} ({order.neighborhood})
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-lg font-bold text-amber-300">
                    R$ {order.total.toFixed(2)}
                  </p>
                  <span
                    className={`text-[11px] font-medium ${
                      order.payment_status === "pago" ? "text-emerald-400" : "text-orange-400"
                    }`}
                  >
                    Pgto: {order.payment_status.toUpperCase()}
                  </span>
                </div>
              </div>

              <div className="rounded-xl bg-[#14100E] p-3 space-y-1 text-xs text-stone-200 border border-amber-500/10">
                {order.items.map((item) => (
                  <div key={item.id} className="flex justify-between">
                    <span>
                      {item.quantity}x {item.name}
                    </span>
                    <span className="font-mono text-stone-400">R$ {item.total_price.toFixed(2)}</span>
                  </div>
                ))}
                {order.notes && <p className="pt-1.5 text-amber-300/90 italic">Obs: {order.notes}</p>}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {order.status !== "entregue" && (
                  <button onClick={() => advanceOrder(order)} className="btn-gold text-xs py-2">
                    Avançar Etapa
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}

                {order.payment_status !== "pago" && (
                  <button onClick={() => sendCharge(order.id)} className="btn-outline text-xs py-2">
                    <CreditCard className="h-3.5 w-3.5 text-amber-400" />
                    Enviar Cobrança
                  </button>
                )}

                {order.fulfillment_type === "delivery" && order.status !== "entregue" && (
                  <div className="flex items-center gap-1.5">
                    <Truck className="h-3.5 w-3.5 text-stone-400" />
                    <select
                      value={order.driver_id || ""}
                      onChange={(e) => e.target.value && assignDriver(order.id, e.target.value)}
                      className="input-royal text-xs py-1.5 w-auto"
                    >
                      <option value="">Despachar entregador...</option>
                      {drivers.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <button
                  onClick={() => copySummary(order)}
                  className="p-2 rounded-xl border border-amber-500/20 text-stone-300 hover:text-amber-300 ml-auto"
                  title="Copiar resumo"
                >
                  <Copy className="h-4 w-4" />
                </button>
                <button
                  onClick={() => window.print()}
                  className="p-2 rounded-xl border border-amber-500/20 text-stone-300 hover:text-amber-300"
                  title="Imprimir"
                >
                  <Printer className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Novo Pedido Manual */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <form onSubmit={handleCreateManual} className="card-royal w-full max-w-md p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-amber-100">Novo Pedido Manual</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-stone-400">
                <X className="h-5 w-5" />
              </button>
            </div>
            <input
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Nome do cliente"
              className="input-royal"
            />
            <input
              required
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              placeholder="WhatsApp (ex: 5511999998888)"
              className="input-royal font-mono"
            />
            <select
              value={selectedItemId}
              onChange={(e) => setSelectedItemId(e.target.value)}
              className="input-royal"
            >
              {menu.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} — R$ {m.price.toFixed(2)}
                </option>
              ))}
            </select>
            <select
              value={selectedFeeId}
              onChange={(e) => setSelectedFeeId(e.target.value)}
              className="input-royal"
            >
              {fees.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name} — R$ {f.fee.toFixed(2)}
                </option>
              ))}
            </select>
            <input
              value={customerAddress}
              onChange={(e) => setCustomerAddress(e.target.value)}
              placeholder="Endereço completo (se entrega)"
              className="input-royal"
            />
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Observações (ex: troco, sem cebola)"
              className="input-royal"
            />
            <button type="submit" className="btn-gold w-full">
              Registrar Pedido
            </button>
          </form>
        </div>
      )}
    </AppShell>
  );
}
