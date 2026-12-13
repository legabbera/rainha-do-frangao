"use client";

import { UserRole, UserSession } from "@/types";

const STORAGE_KEY = "rainha_user_session";

export const DEMO_USERS: Record<UserRole, UserSession & { password: string; label: string }> = {
  dono: {
    id: "usr-dono",
    name: "Dono • Rainha do Frangão",
    email: "dono@rainhadofrangao.com.br",
    password: "1234",
    role: "dono",
    label: "Dono (Acesso Total)"
  },
  vendedor: {
    id: "usr-vendedor",
    name: "Vendedor • Balcão",
    email: "vendedor@rainhadofrangao.com.br",
    password: "1234",
    role: "vendedor",
    label: "Vendedor (Pedidos & Caixa)"
  },
  entregador: {
    id: "drv-1",
    name: "Carlos Motoboy",
    email: "carlos@rainhadofrangao.com.br",
    password: "1234",
    role: "entregador",
    vehicle: "Honda CG 160 • Placa RNF-1020",
    label: "Entregador (Delivery)"
  }
};

export const ROLE_ROUTES: Record<UserRole, string[]> = {
  dono: ["/", "/dashboard", "/pedidos", "/cardapio", "/pagamentos", "/delivery", "/agradecimento"],
  vendedor: ["/", "/pedidos", "/cardapio", "/pagamentos", "/delivery", "/agradecimento"],
  entregador: ["/", "/delivery"]
};

export function getSavedSession(): UserSession {
  if (typeof window === "undefined") return DEMO_USERS.dono;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEMO_USERS.dono;
    const parsed = JSON.parse(raw) as UserSession;
    if (parsed?.role && ROLE_ROUTES[parsed.role]) return parsed;
  } catch {
    // ignore
  }
  return DEMO_USERS.dono;
}

export function saveSession(session: UserSession) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  window.dispatchEvent(new Event("rainha-session-change"));
}
