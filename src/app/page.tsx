"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  HeartHandshake,
  LayoutDashboard,
  Play,
  ShieldCheck,
  Truck,
  UtensilsCrossed,
  Wifi
} from "lucide-react";
import { BotSettings } from "@/types";
import { AgentSimulatorModal } from "@/components/AgentSimulatorModal";
import { SplashScreen } from "@/components/SplashScreen";

export default function AberturaPage() {
  const [settings, setSettings] = useState<BotSettings | null>(null);
  const [simOpen, setSimOpen] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const [forceSplash, setForceSplash] = useState(false);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((d) => setSettings(d.settings))
      .catch(() => {});
  }, []);

  const shortcuts = [
    {
      href: "/dashboard",
      title: "Dash de Controle",
      desc: "Faturamento do dia, ticket médio e pedidos por etapa",
      icon: LayoutDashboard,
      accent: "bg-red-100 text-red-700"
    },
    {
      href: "/pedidos",
      title: "Pedidos",
      desc: "WhatsApp IA + balcão, cobrança e despacho rápido",
      icon: ClipboardList,
      accent: "bg-amber-100 text-amber-800"
    },
    {
      href: "/cardapio",
      title: "Cardápio com Preços",
      desc: "Produtos, fotos otimizadas para WhatsApp e taxas",
      icon: UtensilsCrossed,
      accent: "bg-orange-100 text-orange-700"
    },
    {
      href: "/pagamentos",
      title: "Pagamentos",
      desc: "Maneira 1 (Pix Dinâmico) e Maneira 2 (Entrega)",
      icon: CreditCard,
      accent: "bg-emerald-100 text-emerald-700"
    },
    {
      href: "/delivery",
      title: "Delivery & Entregador",
      desc: "Atribuição de rotas e painel com login e senha",
      icon: Truck,
      accent: "bg-red-100 text-red-700"
    },
    {
      href: "/agradecimento",
      title: "Agradecimento",
      desc: "Mensagem automática de pós-venda e avaliações",
      icon: HeartHandshake,
      accent: "bg-amber-100 text-amber-800"
    }
  ];

  return (
    <div className="min-h-screen bg-[#FFFDF7] text-stone-900 flex flex-col">
      <SplashScreen
        key={replayKey}
        forceShow={forceSplash}
        onFinish={() => setForceSplash(false)}
      />

      {/* Topbar Limpa */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-amber-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="Rainha do Frangão" className="h-11 w-auto object-contain" />
            <div className="hidden sm:block">
              <p className="font-display font-bold text-red-800 leading-tight">Rainha do Frangão</p>
              <p className="text-[11px] text-stone-500">Central de Pedidos & WhatsApp IA</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setForceSplash(true);
                setReplayKey((k) => k + 1);
              }}
              className="btn-outline text-xs py-2 px-3 hidden sm:inline-flex"
              title="Rever animação de abertura"
            >
              <Play className="h-3.5 w-3.5 text-red-600" />
              Abertura
            </button>
            <button onClick={() => setSimOpen(true)} className="btn-red text-xs py-2 px-3.5">
              <Bot className="h-4 w-4 text-amber-300" />
              Simular WhatsApp IA
            </button>
          </div>
        </div>
      </header>

      {/* Hero Principal Reorganizado */}
      <section className="bg-gradient-to-br from-[#991B1B] via-[#B91C1C] to-[#7F1D1D] text-white border-b-4 border-amber-400">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="flex items-center gap-4">
                <img
                  src="/logo.png"
                  alt="Rainha do Frangão"
                  className="w-28 sm:w-36 h-auto drop-shadow-[0_10px_20px_rgba(0,0,0,0.35)] shrink-0"
                />
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 border border-amber-300/40 px-3 py-0.5 text-[11px] font-semibold text-amber-200 mb-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    Sistema Online
                  </span>
                  <h1 className="font-display text-2xl sm:text-4xl font-bold leading-tight text-white">
                    Gestão Completa do seu <span className="text-amber-300">Frangão</span>
                  </h1>
                </div>
              </div>

              <p className="text-amber-50/90 text-sm sm:text-base leading-relaxed max-w-xl">
                Receba pedidos pelo WhatsApp com atendimento IA, envie fotos do cardápio, cobre no
                Pix automático e acompanhe suas entregas em tempo real.
              </p>

              {/* Botões Principais Organizados (2 CTAs claros) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg pt-1">
                <Link href="/dashboard" className="btn-gold py-3 text-sm">
                  Acessar Painel de Gestão
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/delivery?tab=entregador"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-white/30 bg-white/10 px-4 py-3 text-sm font-bold text-white transition hover:bg-white/20"
                >
                  <Truck className="h-4 w-4 text-amber-300" />
                  Login do Entregador
                </Link>
              </div>
            </div>

            {/* Card Compacto de Status Operacional */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 p-5 space-y-3 shadow-xl">
                <div className="flex items-center justify-between border-b border-white/15 pb-2.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-200">
                    Status da Operação
                  </span>
                  <span className="text-xs font-semibold text-emerald-300">Tudo pronto</span>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between rounded-xl bg-black/20 px-3.5 py-2.5">
                    <span className="flex items-center gap-2 text-amber-50">
                      <Wifi className="h-4 w-4 text-amber-300" />
                      Webhook WhatsApp
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-200 font-semibold">
                      {settings?.whatsapp_connected ? "Conectado" : "Pronto"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between rounded-xl bg-black/20 px-3.5 py-2.5">
                    <span className="flex items-center gap-2 text-amber-50">
                      <Bot className="h-4 w-4 text-amber-300" />
                      Agente IA ({settings?.ai_provider === "openai" ? "OpenAI" : "Gemini"})
                    </span>
                    <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                  </div>

                  <div className="flex items-center justify-between rounded-xl bg-black/20 px-3.5 py-2.5">
                    <span className="flex items-center gap-2 text-amber-50">
                      <ShieldCheck className="h-4 w-4 text-amber-300" />
                      Pagamento Padrão
                    </span>
                    <span className="text-amber-200 font-semibold">
                      {settings?.preferred_payment_mode === "maneira_2_manual"
                        ? "Maneira 2"
                        : "Maneira 1 (Pix)"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Grade de Módulos (Visual Limpo e Claro) */}
      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-9 flex-1">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-red-800">
              Módulos do Sistema
            </h2>
            <p className="text-xs sm:text-sm text-stone-500">
              Escolha a área que deseja gerenciar agora
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {shortcuts.map((s) => {
            const Icon = s.icon;
            return (
              <Link
                key={s.href}
                href={s.href}
                className="card-royal p-5 hover:border-red-300 hover:shadow-md hover:-translate-y-0.5 transition group flex items-start gap-4"
              >
                <div className={`p-3 rounded-xl shrink-0 ${s.accent}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-stone-900 group-hover:text-red-700 transition">
                      {s.title}
                    </h3>
                    <ArrowRight className="h-4 w-4 text-stone-400 group-hover:text-red-600 group-hover:translate-x-0.5 transition shrink-0" />
                  </div>
                  <p className="text-xs text-stone-500 mt-1 leading-relaxed">{s.desc}</p>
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
