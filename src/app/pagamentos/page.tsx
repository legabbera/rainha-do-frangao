"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { BotSettings, CardTerminal, PaymentMode, PaymentRecord } from "@/types";
import { CheckCircle2, Copy, CreditCard, Info, Plus, QrCode, RefreshCw, ShieldCheck, Smartphone, Trash2 } from "lucide-react";

export default function PagamentosPage() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [terminals, setTerminals] = useState<CardTerminal[]>([]);
  const [settings, setSettings] = useState<BotSettings | null>(null);
  const [staticPix, setStaticPix] = useState("");
  const [toast, setToast] = useState("");

  // Nova Maquininha
  const [termName, setTermName] = useState("");
  const [termProvider, setTermProvider] = useState("Mercado Pago Point");
  const [termUsage, setTermUsage] = useState<"balcao" | "delivery" | "ambos">("ambos");
  const [termDebit, setTermDebit] = useState("1.99");
  const [termCredit, setTermCredit] = useState("4.74");

  async function loadPayments() {
    const res = await fetch("/api/payments").then((r) => r.json());
    setPayments(res.payments || []);
    setTerminals(res.terminals || []);
    setSettings(res.settings || null);
    setStaticPix(res.settings?.static_pix_key || "");
  }

  async function addTerminal(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/payments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "add_terminal",
        name: termName,
        provider: termProvider,
        usage: termUsage,
        debit_fee: Number(termDebit),
        credit_fee: Number(termCredit)
      })
    });
    setTermName("");
    notify("Maquininha cadastrada com sucesso!");
    loadPayments();
  }

  async function toggleTerminal(id: string) {
    await fetch("/api/payments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "toggle_terminal", id })
    });
    loadPayments();
  }

  async function deleteTerminal(id: string) {
    await fetch("/api/payments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "delete_terminal", id })
    });
    notify("Maquininha removida.");
    loadPayments();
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
        <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-4 py-2.5 text-sm text-emerald-800">
          {toast}
        </div>
      )}

      {/* Modalidades de Pagamento */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <div
          className={`card-royal p-5 space-y-3 border-2 ${
            settings?.preferred_payment_mode !== "maneira_2_manual"
              ? "border-amber-400"
              : "border-amber-200"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-red-600 flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4" />
              Maneira 1 (Preferencial)
            </span>
            {settings?.preferred_payment_mode !== "maneira_2_manual" && (
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-700">
                Padrão Ativo
              </span>
            )}
          </div>
          <h3 className="font-semibold text-stone-900">Cobrança Automática / Pix Dinâmico via Gateway</h3>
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
              : "border-amber-200"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-600 flex items-center gap-1.5">
              <QrCode className="h-4 w-4 text-red-600" />
              Maneira 2 (Alternativa)
            </span>
            {settings?.preferred_payment_mode === "maneira_2_manual" && (
              <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-700">
                Padrão Ativo
              </span>
            )}
          </div>
          <h3 className="font-semibold text-stone-900">Pix Copia e Cola Estático / Pagamento na Entrega</h3>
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

      {/* Maquininhas do Dono & Como Configurar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <form onSubmit={addTerminal} className="card-royal p-5 space-y-3 h-fit">
          <h2 className="font-semibold text-stone-900 flex items-center gap-2 text-sm">
            <Smartphone className="h-4 w-4 text-red-600" />
            Cadastrar Maquininha do Dono
          </h2>
          <input
            required
            value={termName}
            onChange={(e) => setTermName(e.target.value)}
            placeholder="Nome (ex: Point Pro Balcão / Ton Motoboy)"
            className="input-royal text-xs"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={termProvider}
              onChange={(e) => setTermProvider(e.target.value)}
              className="input-royal text-xs"
            >
              <option>Mercado Pago Point</option>
              <option>Ton / Stone</option>
              <option>PagBank</option>
              <option>InfinitePay</option>
              <option>Cielo / Rede</option>
              <option>SumUp</option>
            </select>
            <select
              value={termUsage}
              onChange={(e) => setTermUsage(e.target.value as "balcao" | "delivery" | "ambos")}
              className="input-royal text-xs"
            >
              <option value="ambos">Balcão e Delivery</option>
              <option value="balcao">Só Balcão</option>
              <option value="delivery">Só Delivery</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              step="0.01"
              value={termDebit}
              onChange={(e) => setTermDebit(e.target.value)}
              placeholder="Taxa Débito %"
              className="input-royal text-xs font-mono"
            />
            <input
              type="number"
              step="0.01"
              value={termCredit}
              onChange={(e) => setTermCredit(e.target.value)}
              placeholder="Taxa Crédito %"
              className="input-royal text-xs font-mono"
            />
          </div>
          <button type="submit" className="btn-gold w-full text-xs">
            <Plus className="h-4 w-4" />
            Salvar Maquininha
          </button>
        </form>

        <div className="lg:col-span-2 card-royal p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-stone-900 text-sm">
              Maquininhas Cadastradas ({terminals.length})
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {terminals.map((t) => (
              <div
                key={t.id}
                className={`p-3.5 rounded-xl border border-amber-200 bg-amber-50/50 flex flex-col justify-between gap-2 ${
                  !t.active ? "opacity-55" : ""
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-stone-900 text-sm">{t.name}</p>
                    <p className="text-xs text-stone-500">
                      {t.provider} • <span className="uppercase">{t.usage}</span>
                    </p>
                  </div>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                      t.active ? "bg-emerald-100 text-emerald-700" : "bg-stone-200 text-stone-600"
                    }`}
                  >
                    {t.active ? "ATIVA" : "PAUSADA"}
                  </span>
                </div>
                <p className="text-xs font-mono text-stone-700">
                  Débito: {t.debit_fee}% • Crédito: {t.credit_fee}%
                </p>
                <div className="flex items-center justify-between pt-1 border-t border-amber-200/70">
                  <button
                    onClick={() => toggleTerminal(t.id)}
                    className="text-xs font-semibold text-red-700 hover:underline"
                  >
                    {t.active ? "Pausar" : "Ativar"}
                  </button>
                  <button onClick={() => deleteTerminal(t.id)} className="text-red-500 hover:text-red-700">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 text-xs text-stone-700 space-y-1">
            <p className="font-bold text-red-800 flex items-center gap-1.5">
              <Info className="h-4 w-4" />
              Como configurar e usar as maquininhas:
            </p>
            <p>1. Cadastre acima cada maquininha do dono (Balcão ou Delivery) com as taxas reais da operadora.</p>
            <p>2. Para integração automática com **Mercado Pago Point**, basta adicionar `MP_ACCESS_TOKEN` nas variáveis de ambiente da Vercel/VPS.</p>
            <p>3. Nas entregas com cartão na porta, o entregador passa na maquininha cadastrada e clica em **Confirmar Pagamento Recebido** no celular dele.</p>
          </div>
        </div>
      </div>

      {/* Histórico de Cobranças */}
      <div className="card-royal overflow-hidden">
        <div className="px-5 py-4 border-b border-amber-200 flex items-center justify-between">
          <h2 className="font-semibold text-stone-900 flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-red-600" />
            Histórico de Cobranças ({payments.length})
          </h2>
        </div>

        <div className="divide-y divide-amber-500/10">
          {payments.map((p) => (
            <div key={p.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-red-600">#{p.order_number}</span>
                  <span className="font-medium text-stone-900">{p.customer_name}</span>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-stone-100 text-stone-600">
                    {p.mode === "maneira_1_gateway" ? "Maneira 1 • Gateway" : "Maneira 2 • Manual"}
                  </span>
                </div>
                <p className="text-xs text-stone-400">
                  Método: <span className="text-stone-700">{p.method}</span> • WhatsApp:{" "}
                  {p.sent_via_whatsapp ? "Enviado" : "Pendente"}
                  {p.change_for ? ` • Troco para R$ ${p.change_for.toFixed(2)}` : ""}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono font-bold text-red-700 mr-2">
                  R$ {p.amount.toFixed(2)}
                </span>
                <span
                  className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                    p.status === "pago"
                      ? "bg-emerald-500/15 text-emerald-700"
                      : "bg-orange-500/15 text-orange-700"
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

