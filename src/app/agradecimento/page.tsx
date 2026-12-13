"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { BotSettings, Order, ThankYouLog } from "@/types";
import { HeartHandshake, Save, Send, Star } from "lucide-react";

export default function AgradecimentoPage() {
  const [settings, setSettings] = useState<BotSettings | null>(null);
  const [logs, setLogs] = useState<ThankYouLog[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [template, setTemplate] = useState("");
  const [autoTrigger, setAutoTrigger] = useState(true);
  const [selectedOrderId, setSelectedOrderId] = useState("");
  const [toast, setToast] = useState("");

  async function loadAll() {
    const [sRes, oRes] = await Promise.all([
      fetch("/api/settings").then((r) => r.json()),
      fetch("/api/orders").then((r) => r.json())
    ]);
    setSettings(sRes.settings);
    setTemplate(sRes.settings?.thank_you_template || "");
    setAutoTrigger(Boolean(sRes.settings?.thank_you_auto_trigger));
    setLogs(sRes.thankYouLogs || []);
    setOrders(oRes.orders || []);
    if (!selectedOrderId && oRes.orders?.[0]) setSelectedOrderId(oRes.orders[0].id);
  }

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  }

  async function saveTemplate(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        thank_you_template: template,
        thank_you_auto_trigger: autoTrigger
      })
    });
    notify("Template de agradecimento salvo!");
    loadAll();
  }

  async function sendManual() {
    if (!selectedOrderId) return;
    await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "send_thank_you", order_id: selectedOrderId })
    });
    notify("Mensagem de agradecimento disparada no WhatsApp!");
    loadAll();
  }

  async function saveRating(id: string, rating: number) {
    await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "save_feedback", id, rating })
    });
    notify("Avaliação registrada!");
    loadAll();
  }

  const preview = template
    .replaceAll("{nome_cliente}", "Mariana Silva")
    .replaceAll("{numero_pedido}", "1001")
    .replaceAll("{nome_loja}", settings?.store_name || "Rainha do Frangão");

  return (
    <AppShell
      title="Agradecimento & Pós-Venda"
      subtitle="Configure a mensagem automática após a entrega ou pagamento e acompanhe avaliações"
    >
      {toast && (
        <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-4 py-2.5 text-sm text-emerald-200">
          {toast}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Editor de Template */}
        <form onSubmit={saveTemplate} className="card-royal p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-amber-100 flex items-center gap-2">
              <HeartHandshake className="h-4 w-4 text-amber-400" />
              Template de Mensagem
            </h2>
            <label className="flex items-center gap-2 text-xs text-stone-300 cursor-pointer">
              <input
                type="checkbox"
                checked={autoTrigger}
                onChange={(e) => setAutoTrigger(e.target.checked)}
                className="accent-amber-500"
              />
              Disparo automático na entrega
            </label>
          </div>

          <textarea
            rows={4}
            value={template}
            onChange={(e) => setTemplate(e.target.value)}
            className="input-royal"
          />

          <div className="flex flex-wrap gap-1.5 text-[11px] text-amber-300">
            <span className="px-2 py-0.5 rounded bg-amber-500/10 font-mono">{"{nome_cliente}"}</span>
            <span className="px-2 py-0.5 rounded bg-amber-500/10 font-mono">{"{numero_pedido}"}</span>
            <span className="px-2 py-0.5 rounded bg-amber-500/10 font-mono">{"{nome_loja}"}</span>
          </div>

          <div className="rounded-xl bg-[#14100E] p-3.5 border border-amber-500/15">
            <p className="text-[11px] uppercase text-stone-400 mb-1">Prévia no WhatsApp</p>
            <p className="text-xs text-amber-50 whitespace-pre-wrap">{preview}</p>
          </div>

          <button type="submit" className="btn-gold">
            <Save className="h-4 w-4" />
            Salvar Configuração
          </button>
        </form>

        {/* Disparo Manual */}
        <div className="card-royal p-5 space-y-4 h-fit">
          <h2 className="font-semibold text-amber-100">Disparo Manual de Agradecimento</h2>
          <p className="text-xs text-stone-400">
            Selecione qualquer pedido para enviar ou reenviar a mensagem de agradecimento agora pelo WhatsApp.
          </p>
          <select
            value={selectedOrderId}
            onChange={(e) => setSelectedOrderId(e.target.value)}
            className="input-royal"
          >
            {orders.map((o) => (
              <option key={o.id} value={o.id}>
                #{o.order_number} — {o.customer_name} ({o.status})
              </option>
            ))}
          </select>
          <button onClick={sendManual} className="btn-gold w-full">
            <Send className="h-4 w-4" />
            Enviar Agradecimento Agora
          </button>
        </div>
      </div>

      {/* Histórico e Avaliações */}
      <div className="card-royal overflow-hidden">
        <div className="px-5 py-4 border-b border-amber-500/15">
          <h2 className="font-semibold text-amber-100">
            Histórico de Agradecimentos & Avaliações ({logs.length})
          </h2>
        </div>
        <div className="divide-y divide-amber-500/10">
          {logs.map((log) => (
            <div key={log.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-amber-400">#{log.order_number}</span>
                  <span className="font-medium text-amber-100">{log.customer_name}</span>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-white/5 text-stone-300">
                    {log.trigger_type}
                  </span>
                </div>
                <p className="text-xs text-stone-400">{log.message}</p>
                {log.feedback && <p className="text-xs text-emerald-300 italic">“{log.feedback}”</p>}
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => saveRating(log.id, star)}
                    className="p-1"
                    title={`Avaliar ${star} estrelas`}
                  >
                    <Star
                      className={`h-4 w-4 ${
                        (log.rating || 0) >= star
                          ? "fill-amber-400 text-amber-400"
                          : "text-stone-600"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
