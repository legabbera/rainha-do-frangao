"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { BotSettings, Order } from "@/types";
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Clock,
  DollarSign,
  ShoppingBag,
  TrendingUp,
  Truck
} from "lucide-react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const STATUS_LABELS: Record<string, string> = {
  novo: "Novo",
  aguardando_pagamento: "Aguardando Pgto",
  em_preparo: "Em Preparo",
  em_entrega: "Em Entrega",
  entregue: "Entregue"
};

export default function DashboardPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [settings, setSettings] = useState<BotSettings | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/orders").then((r) => r.json()),
      fetch("/api/settings").then((r) => r.json())
    ])
      .then(([ordData, setData]) => {
        setOrders(ordData.orders || []);
        setSettings(setData.settings || null);
      })
      .catch(() => {});
  }, []);

  const kpis = useMemo(() => {
    const valid = orders.filter((o) => o.status !== "cancelado");
    const revenue = valid.reduce((acc, o) => acc + o.total, 0);
    const count = valid.length;
    const avgTicket = count > 0 ? revenue / count : 0;
    const pendingPay = valid.filter((o) => o.payment_status === "pendente").length;
    const inDelivery = valid.filter((o) => o.status === "em_entrega").length;
    return { revenue, count, avgTicket, pendingPay, inDelivery };
  }, [orders]);

  const chartData = useMemo(() => {
    return Object.entries(STATUS_LABELS).map(([key, label]) => ({
      name: label,
      pedidos: orders.filter((o) => o.status === key).length
    }));
  }, [orders]);

  return (
    <AppShell
      title="Dash de Controle"
      subtitle="Visão em tempo real do faturamento, pedidos por etapa e status do Agente IA"
    >
      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="card-royal p-5">
          <div className="flex items-center justify-between text-stone-400 text-xs">
            <span>Faturamento do Dia</span>
            <DollarSign className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-amber-300">
            R$ {kpis.revenue.toFixed(2)}
          </p>
          <p className="text-xs text-emerald-400 mt-1">WhatsApp IA + Balcão</p>
        </div>

        <div className="card-royal p-5">
          <div className="flex items-center justify-between text-stone-400 text-xs">
            <span>Pedidos Hoje</span>
            <ShoppingBag className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-amber-100">{kpis.count}</p>
          <p className="text-xs text-stone-400 mt-1">{kpis.inDelivery} em rota de entrega</p>
        </div>

        <div className="card-royal p-5">
          <div className="flex items-center justify-between text-stone-400 text-xs">
            <span>Ticket Médio</span>
            <TrendingUp className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-amber-100">
            R$ {kpis.avgTicket.toFixed(2)}
          </p>
          <p className="text-xs text-stone-400 mt-1">Com adicionais e taxas</p>
        </div>

        <div className="card-royal p-5">
          <div className="flex items-center justify-between text-stone-400 text-xs">
            <span>Aguardando Pagamento</span>
            <Clock className="h-4 w-4 text-orange-400" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-orange-300">{kpis.pendingPay}</p>
          <p className="text-xs text-stone-400 mt-1">Pix Dinâmico / Entrega</p>
        </div>
      </div>

      {/* Gráfico + Status IA/Alertas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card-royal p-5 lg:col-span-2">
          <h2 className="font-semibold text-amber-100 mb-4">Pedidos por Status</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="name" stroke="#a8a29e" fontSize={12} />
                <YAxis allowDecimals={false} stroke="#a8a29e" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1E1815",
                    borderColor: "rgba(245,158,11,0.3)",
                    borderRadius: "12px",
                    color: "#fff"
                  }}
                />
                <Bar dataKey="pedidos" fill="#F59E0B" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-4">
          <div className="card-royal p-5 space-y-3">
            <div className="flex items-center gap-2 text-amber-300 font-semibold text-sm">
              <Bot className="h-4 w-4" />
              Agente IA & Webhook
            </div>
            <div className="text-xs space-y-2 text-stone-300">
              <p className="flex justify-between">
                <span className="text-stone-400">Provedor IA:</span>
                <span className="font-mono text-amber-200 uppercase">
                  {settings?.ai_provider || "gemini"}
                </span>
              </p>
              <p className="flex justify-between">
                <span className="text-stone-400">Modelo:</span>
                <span className="font-mono">{settings?.ai_model || "gemini-2.0-flash"}</span>
              </p>
              <p className="flex justify-between">
                <span className="text-stone-400">Pagamento Padrão:</span>
                <span className="text-emerald-400">
                  {settings?.preferred_payment_mode === "maneira_2_manual" ? "Maneira 2" : "Maneira 1"}
                </span>
              </p>
            </div>
          </div>

          <div className="card-royal p-5 space-y-3">
            <div className="flex items-center gap-2 text-amber-300 font-semibold text-sm">
              <AlertTriangle className="h-4 w-4" />
              Alertas Rápidos
            </div>
            <ul className="space-y-2 text-xs text-stone-300">
              {kpis.pendingPay > 0 && (
                <li className="flex items-center gap-2 p-2.5 rounded-xl bg-orange-500/10 border border-orange-500/20">
                  <Clock className="h-4 w-4 text-orange-400 shrink-0" />
                  <span>{kpis.pendingPay} pedido(s) com pagamento pendente.</span>
                </li>
              )}
              {kpis.inDelivery > 0 && (
                <li className="flex items-center gap-2 p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20">
                  <Truck className="h-4 w-4 text-amber-400 shrink-0" />
                  <span>{kpis.inDelivery} pedido(s) em rota com entregador.</span>
                </li>
              )}
              <li className="flex items-center gap-2 p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>Cache do cardápio ativo para economia de tokens.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
