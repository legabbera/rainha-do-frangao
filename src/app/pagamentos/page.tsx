"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { BotSettings, PaymentMode, PaymentRecord } from "@/types";
import { CheckCircle2, Copy, CreditCard, QrCode, RefreshCw, ShieldCheck } from "lucide-react";

export default function PagamentosPage() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [settings, setSettings] = useState<BotSettings | null>(null);
  const [staticPix, setStaticPix] = useState("");
  const [toast, setToast] = useState("");

  async function loadPayments() {
    const res = await fetch("/api/payments").then((r) => r.json());
    setPayments(res.payments || []);
    setSettings(res.settings || null);
    setStaticPix(res.settings?.static_pix_key || "");
  }

  useEffect(() => {
    loadPayments();
  }, []);

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  }

  async function setPreferredMode(mode: PaymentMode) {
    await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ preferred_payment_mode: mode, static_pix_key: staticPix })
    });
    notify(
      mode === "maneira_1_gateway"
        ? "Maneira 1 (Preferencial — Pix Dinâmico) definida como padrão!"
        : "Maneira 2 (Pix Estático / Entrega) definida como padrão!"
    );
    loadPayments();
  }

  async function markPaid(id: string) {
    await fetch("/api/payments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: "pago" })
    });
    notify("Pagamento confirmado e pedido atualizado!");
    loadPayments();
  }

  async function resendCharge(orderId: string) {
    await fetch("/api/payments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order_id: orderId })
    });
    notify("Nova cobrança enviada no histórico do WhatsApp!");
    loadPayments();
  }

  return (
    <AppShell
      title="Pagamentos"
      subtitle="Operação nas duas modalidades com preferência padrão pela Maneira 1 (Pix Dinâmico / Gateway)"
    >
      {toast && (
        <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-4 py-2.5 text-sm text-emerald-200">
          {toast}
        </div>
      )}

      {/* Modalidades de Pagamento */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <div
          className={`card-royal p-5 space-y-3 border-2 ${
            settings?.preferred_payment_mode !== "maneira_2_manual"
              ? "border-amber-400"
              : "border-amber-500/15"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4" />
              Maneira 1 (Preferencial)
            </span>
            {settings?.preferred_payment_mode !== "maneira_2_manual" && (
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                Padrão Ativo
              </span>
            )}
          </div>
          <h3 className="font-semibold text-amber-100">Cobrança Automática / Pix Dinâmico via Gateway</h3>
          <p className="text-xs text-stone-400">
            Gera Pix dinâmico / link de pagamento automaticamente ao fechar o pedido no WhatsApp, com
            acompanhamento de status e confirmação automática via webhook (ou baixa manual).
          </p>
          <button
            onClick={() => setPreferredMode("maneira_1_gateway")}
            className="btn-gold text-xs"
          >
            Usar Maneira 1 como Padrão
          </button>
        </div>

        <div
          className={`card-royal p-5 space-y-3 border-2 ${
            settings?.preferred_payment_mode === "maneira_2_manual"
              ? "border-amber-400"
              : "border-amber-500/15"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-300 flex items-center gap-1.5">
              <QrCode className="h-4 w-4 text-amber-400" />
              Maneira 2 (Alternativa)
            </span>
            {settings?.preferred_payment_mode === "maneira_2_manual" && (
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                Padrão Ativo
              </span>
            )}
          </div>
          <h3 className="font-semibold text-amber-100">Pix Copia e Cola Estático / Pagamento na Entrega</h3>
          <p className="text-xs text-stone-400">
            Envia sua chave Pix fixa ou opções (Cartão na entrega / Dinheiro com troco) pelo WhatsApp,
            com baixa manual aqui no painel.
          </p>
          <div className="flex gap-2">
            <input
              value={staticPix}
              onChange={(e) => setStaticPix(e.target.value)}
              placeholder="Chave Pix estática"
              className="input-royal text-xs flex-1"
            />
            <button
              onClick={() => setPreferredMode("maneira_2_manual")}
              className="btn-outline text-xs shrink-0"
            >
              Ativar Maneira 2
            </button>
          </div>
        </div>
      </div>

      {/* Histórico de Cobranças */}
      <div className="card-royal overflow-hidden">
        <div className="px-5 py-4 border-b border-amber-500/15 flex items-center justify-between">
          <h2 className="font-semibold text-amber-100 flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-amber-400" />
            Histórico de Cobranças ({payments.length})
          </h2>
        </div>

        <div className="divide-y divide-amber-500/10">
          {payments.map((p) => (
            <div key={p.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-amber-400">#{p.order_number}</span>
                  <span className="font-medium text-amber-100">{p.customer_name}</span>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/5 text-stone-300">
                    {p.mode === "maneira_1_gateway" ? "Maneira 1 • Gateway" : "Maneira 2 • Manual"}
                  </span>
                </div>
                <p className="text-xs text-stone-400">
                  Método: <span className="text-stone-200">{p.method}</span> • WhatsApp:{" "}
                  {p.sent_via_whatsapp ? "Enviado" : "Pendente"}
                  {p.change_for ? ` • Troco para R$ ${p.change_for.toFixed(2)}` : ""}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono font-bold text-amber-300 mr-2">
                  R$ {p.amount.toFixed(2)}
                </span>
                <span
                  className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                    p.status === "pago"
                      ? "bg-emerald-500/15 text-emerald-300"
                      : "bg-orange-500/15 text-orange-300"
                  }`}
                >
                  {p.status.toUpperCase()}
                </span>

                {p.pix_copy_paste && (
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(p.pix_copy_paste || "");
                      notify("Código Pix copiado!");
                    }}
                    className="btn-outline text-xs py-1.5 px-2.5"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Pix
                  </button>
                )}

                {p.status !== "pago" && (
                  <>
                    <button onClick={() => markPaid(p.id)} className="btn-gold text-xs py-1.5 px-3">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Confirmar Pgto
                    </button>
                    <button
                      onClick={() => resendCharge(p.order_id)}
                      className="btn-outline text-xs py-1.5 px-2.5"
                      title="Reenviar cobrança"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
