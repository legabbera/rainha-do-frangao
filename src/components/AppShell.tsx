"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bot,
  ClipboardList,
  CreditCard,
  Crown,
  HeartHandshake,
  Home,
  LayoutDashboard,
  Menu,
  Truck,
  UtensilsCrossed,
  X
} from "lucide-react";
import { AgentSimulatorModal } from "@/components/AgentSimulatorModal";

const NAV_ITEMS = [
  { href: "/", label: "Abertura", icon: Home },
  { href: "/dashboard", label: "Dash de Controle", icon: LayoutDashboard },
  { href: "/pedidos", label: "Pedidos", icon: ClipboardList },
  { href: "/cardapio", label: "Cardápio com Preços", icon: UtensilsCrossed },
  { href: "/pagamentos", label: "Pagamentos", icon: CreditCard },
  { href: "/delivery", label: "Delivery", icon: Truck },
  { href: "/agradecimento", label: "Agradecimento", icon: HeartHandshake }
];

export function AppShell({
  title,
  subtitle,
  children
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [simOpen, setSimOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-[#14100E] text-amber-50">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-amber-500/15 bg-[#191310]">
        <div className="flex items-center gap-3 px-5 py-5 border-b border-amber-500/15">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center text-stone-950 shadow-lg shadow-amber-900/40">
            <Crown className="h-6 w-6" />
          </div>
          <div>
            <p className="font-display text-lg font-bold leading-tight text-amber-400">
              Rainha do Frangão
            </p>
            <p className="text-[11px] text-stone-400">Gestão & WhatsApp IA</p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                  active
                    ? "bg-gradient-to-r from-amber-500/20 to-orange-600/15 text-amber-300 border border-amber-500/30"
                    : "text-stone-300 hover:bg-white/5 hover:text-amber-100"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-amber-500/15 space-y-2">
          <button onClick={() => setSimOpen(true)} className="btn-gold w-full text-xs">
            <Bot className="h-4 w-4" />
            Simulador WhatsApp IA
          </button>
          <p className="text-[11px] text-center text-stone-500">
            VPS Hostinger • Free Tier Ready
          </p>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/70" onClick={() => setMobileOpen(false)} />
          <div className="relative w-72 max-w-[85vw] bg-[#191310] border-r border-amber-500/20 flex flex-col z-10">
            <div className="flex items-center justify-between px-4 py-4 border-b border-amber-500/15">
              <div className="flex items-center gap-2.5">
                <Crown className="h-6 w-6 text-amber-400" />
                <span className="font-display font-bold text-amber-400">Rainha do Frangão</span>
              </div>
              <button onClick={() => setMobileOpen(false)} className="p-1.5 text-stone-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const active = pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                      active
                        ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                        : "text-stone-300 hover:bg-white/5"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="p-4 border-t border-amber-500/15">
              <button
                onClick={() => {
                  setMobileOpen(false);
                  setSimOpen(true);
                }}
                className="btn-gold w-full text-xs"
              >
                <Bot className="h-4 w-4" />
                Simulador WhatsApp IA
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 border-b border-amber-500/15 bg-[#14100E]/90 backdrop-blur-md px-4 sm:px-6 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-amber-500/20 text-amber-300"
              aria-label="Abrir menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-xl sm:text-2xl font-bold text-amber-100 truncate">
                {title}
              </h1>
              {subtitle && <p className="text-xs sm:text-sm text-stone-400 truncate">{subtitle}</p>}
            </div>
          </div>

          <button onClick={() => setSimOpen(true)} className="btn-outline text-xs shrink-0">
            <Bot className="h-4 w-4 text-amber-400" />
            <span className="hidden sm:inline">Testar Agente IA</span>
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>

      {simOpen && <AgentSimulatorModal onClose={() => setSimOpen(false)} />}
    </div>
  );
}
