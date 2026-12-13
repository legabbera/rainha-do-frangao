"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bot,
  ClipboardList,
  CreditCard,
  HeartHandshake,
  Home,
  LayoutDashboard,
  Menu,
  Shield,
  Truck,
  UtensilsCrossed,
  X
} from "lucide-react";
import { AgentSimulatorModal } from "@/components/AgentSimulatorModal";
import { DEMO_USERS, getSavedSession, ROLE_ROUTES, saveSession } from "@/lib/auth";
import { UserRole, UserSession } from "@/types";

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
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [simOpen, setSimOpen] = useState(false);
  const [session, setSession] = useState<UserSession>(DEMO_USERS.dono);

  useEffect(() => {
    setSession(getSavedSession());
    const onChange = () => setSession(getSavedSession());
    window.addEventListener("rainha-session-change", onChange);
    return () => window.removeEventListener("rainha-session-change", onChange);
  }, []);

  const allowedRoutes = ROLE_ROUTES[session.role] || ROLE_ROUTES.dono;
  const visibleNav = NAV_ITEMS.filter((item) => allowedRoutes.includes(item.href));

  function handleRoleSwitch(role: UserRole) {
    const next = DEMO_USERS[role];
    saveSession(next);
    setSession(next);
    if (role === "entregador") {
      router.push("/delivery?tab=entregador");
    } else if (!ROLE_ROUTES[role].includes(pathname)) {
      router.push(role === "vendedor" ? "/pedidos" : "/dashboard");
    }
  }

  return (
    <div className="min-h-screen flex bg-[#FFFDF7] text-stone-900">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-red-900/20 bg-gradient-to-b from-[#991B1B] via-[#B91C1C] to-[#7F1D1D] text-white">
        <div className="flex items-center justify-center px-4 py-4 border-b border-white/15">
          <Link href="/" className="block">
            <img
              src="/logo.png"
              alt="Rainha do Frangão"
              className="h-16 w-auto object-contain drop-shadow-md"
            />
          </Link>
        </div>

        {/* Nível de Acesso Ativo */}
        <div className="px-3 pt-3">
          <div className="rounded-xl bg-black/20 border border-white/15 p-2.5 space-y-1.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-200 uppercase tracking-wider">
              <Shield className="h-3.5 w-3.5" />
              Nível de Acesso
            </div>
            <select
              value={session.role}
              onChange={(e) => handleRoleSwitch(e.target.value as UserRole)}
              className="w-full rounded-lg bg-white/10 border border-white/20 px-2.5 py-1.5 text-xs font-semibold text-white focus:outline-none"
            >
              <option value="dono" className="text-stone-900">
                👑 Dono (Acesso Total)
              </option>
              <option value="vendedor" className="text-stone-900">
                🛒 Vendedor (Pedidos/Caixa)
              </option>
              <option value="entregador" className="text-stone-900">
                🛵 Entregador (Delivery)
              </option>
            </select>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {visibleNav.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                  active
                    ? "bg-amber-400 text-stone-950 shadow-md shadow-black/15"
                    : "text-amber-50/90 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/15 space-y-2">
          {session.role !== "entregador" && (
            <button onClick={() => setSimOpen(true)} className="btn-gold w-full text-xs">
              <Bot className="h-4 w-4" />
              Simulador WhatsApp IA
            </button>
          )}
          <p className="text-[11px] text-center text-amber-200/75">
            Perfil: <span className="font-bold uppercase">{session.role}</span>
          </p>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <div className="relative w-72 max-w-[85vw] bg-gradient-to-b from-[#991B1B] to-[#7F1D1D] text-white flex flex-col z-10 shadow-2xl">
            <div className="flex items-center justify-between px-4 py-4 border-b border-white/15">
              <img src="/logo.png" alt="Rainha do Frangão" className="h-11 w-auto" />
              <button onClick={() => setMobileOpen(false)} className="p-1.5 text-amber-100 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="px-3 pt-3">
              <select
                value={session.role}
                onChange={(e) => {
                  handleRoleSwitch(e.target.value as UserRole);
                  setMobileOpen(false);
                }}
                className="w-full rounded-lg bg-white/10 border border-white/20 px-2.5 py-2 text-xs font-semibold text-white"
              >
                <option value="dono" className="text-stone-900">
                  👑 Dono (Acesso Total)
                </option>
                <option value="vendedor" className="text-stone-900">
                  🛒 Vendedor (Pedidos/Caixa)
                </option>
                <option value="entregador" className="text-stone-900">
                  🛵 Entregador (Delivery)
                </option>
              </select>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {visibleNav.map((item) => {
                const active = pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold ${
                      active
                        ? "bg-amber-400 text-stone-950"
                        : "text-amber-50/90 hover:bg-white/10"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            {session.role !== "entregador" && (
              <div className="p-4 border-t border-white/15">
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
            )}
          </div>
        </div>
      )}

      {/* Main Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 border-b border-amber-200/80 bg-white/95 backdrop-blur-md px-4 sm:px-6 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-amber-300 text-red-700 bg-amber-50"
              aria-label="Abrir menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-xl sm:text-2xl font-bold text-red-800 truncate">
                {title}
              </h1>
              {subtitle && <p className="text-xs sm:text-sm text-stone-500 truncate">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-amber-100 border border-amber-300 px-3 py-1 text-xs font-bold text-red-800 uppercase">
              {session.role}
            </span>
            {session.role !== "entregador" && (
              <button onClick={() => setSimOpen(true)} className="btn-red text-xs shrink-0">
                <Bot className="h-4 w-4 text-amber-300" />
                <span className="hidden sm:inline">Testar Agente IA</span>
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>

      {simOpen && <AgentSimulatorModal onClose={() => setSimOpen(false)} />}
    </div>
  );
}
