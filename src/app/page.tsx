"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  Crown,
  HeartHandshake,
  LayoutDashboard,
  ShieldCheck,
  Truck,
  UtensilsCrossed,
  Wifi
} from "lucide-react";
import { BotSettings } from "@/types";
import { AgentSimulatorModal } from "@/components/AgentSimulatorModal";

export default function AberturaPage() {
  const [settings, setSettings] = useState<BotSettings | null>(null);
  const [simOpen, setSimOpen] = useState(false);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((d) => setSettings(d.settings))
      .catch(() => {});
  }, []);

  const shortcuts = [
    { href: "/dashboard", title: "Dash de Controle", desc: "KPIs em tempo real e faturamento", icon: LayoutDashboard },
    { href: "/pedidos", title: "Pedidos", desc: "WhatsApp IA + balcão e despacho", icon: ClipboardList },
    { href: "/cardapio", title: "Cardápio com Preços", desc: "Produtos, imagens e taxas de entrega", icon: UtensilsCrossed },
    { href: "/pagamentos", title: "Pagamentos", desc: "Maneira 1 (Pix Dinâmico) e Maneira 2", icon: CreditCard },
    { href: "/delivery", title: "Delivery & Entregador", desc: "Atribuição e painel com login/senha", icon: Truck },
    { href: "/agradecimento", title: "Agradecimento", desc: "Pós-venda automático e avaliações", icon: HeartHandshake }
  ];

  return (
    <div className="min-h-screen bg-[#14100E] text-amber-50 flex flex-col">
      {/* Hero Abertura */}
      <div className="relative overflow-hidden border-b border-amber-500/15 bg-gradient-to-b from-[#261811] via-[#191310] to-[#14100E]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
            <div className="space-y-4 max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-xs font-medium text-amber-300">
                <Crown className="h-3.5 w-3.5" />
                Sistema Oficial • VPS Hostinger Ready
              </div>
              <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-amber-100">
                Rainha do <span className="text-amber-400">Frangão</span>
              </h1>
              <p className="text-stone-300 text-base sm:text-lg leading-relaxed">
                Gestão completa de pedidos, cardápio com envio de imagens no WhatsApp, cobrança
                automática Pix (Maneira 1), controle de entregas com login do motoboy e pós-venda inteligente.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link href="/dashboard" className="btn-gold">
                  Acessar Painel de Gestão
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/delivery?tab=entregador" className="btn-outline">
                  <Truck className="h-4 w-4 text-amber-400" />
                  Login do Entregador
                </Link>
                <button onClick={() => setSimOpen(true)} className="btn-outline">
                  <Bot className="h-4 w-4 text-emerald-400" />
                  Simular WhatsApp IA
                </button>
              </div>
            </div>

            {/* Status Card WhatsApp + IA */}
            <div className="card-royal p-5 w-full lg:w-96 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-wider text-stone-400 font-semibold">
                  Status Operacional
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  Online
                </span>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between p-3 rounded-xl bg-[#14100E] border border-amber-500/10">
                  <div className="flex items-center gap-2.5">
                    <Wifi className="h-4 w-4 text-amber-400" />
                    <div>
                      <p className="font-medium text-amber-100">Webhook WhatsApp</p>
                      <p className="text-xs text-stone-400 font-mono">/api/webhooks/whatsapp</p>
                    </div>
                  </div>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300">
                    {settings?.whatsapp_connected ? "Conectado" : "Pronto"}
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl bg-[#14100E] border border-amber-500/10">
                  <div className="flex items-center gap-2.5">
                    <Bot className="h-4 w-4 text-amber-400" />
                    <div>
                      <p className="font-medium text-amber-100">Agente de IA</p>
                      <p className="text-xs text-stone-400">
                        {settings?.ai_provider === "openai" ? "OpenAI" : "Google Gemini (Free Tier)"}
                      </p>
                    </div>
                  </div>
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl bg-[#14100E] border border-amber-500/10">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="h-4 w-4 text-amber-400" />
                    <div>
                      <p className="font-medium text-amber-100">Pagamento Padrão</p>
                      <p className="text-xs text-stone-400">
                        {settings?.preferred_payment_mode === "maneira_2_manual"
                          ? "Maneira 2 • Pix Estático / Entrega"
                          : "Maneira 1 • Pix Dinâmico Gateway"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Atalhos Rápidos */}
      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 flex-1">
        <h2 className="text-sm uppercase tracking-wider text-amber-400/90 font-semibold mb-4">
          Acesso Rápido às Telas do Sistema
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {shortcuts.map((s) => {
            const Icon = s.icon;
            return (
              <Link
                key={s.href}
                href={s.href}
                className="card-royal p-5 hover:border-amber-400/40 transition group flex items-start gap-4"
              >
                <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 group-hover:bg-amber-500 group-hover:text-stone-950 transition">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-amber-100 group-hover:text-amber-300 transition">
                    {s.title}
                  </h3>
                  <p className="text-xs text-stone-400 mt-1">{s.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </main>

      {simOpen && <AgentSimulatorModal onClose={() => setSimOpen(false)} />}
    </div>
  );
}
