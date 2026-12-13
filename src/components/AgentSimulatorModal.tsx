"use client";

import React, { useState } from "react";
import { Bot, Mic, Send, Sparkles, X } from "lucide-react";

interface ChatBubble {
  id: string;
  sender: "client" | "agent";
  text: string;
  mediaUrl?: string;
  meta?: string;
}

export function AgentSimulatorModal({ onClose }: { onClose: () => void }) {
  const [phone, setPhone] = useState("5511998887766");
  const [customerName, setCustomerName] = useState("Lucas Teste");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [bubbles, setBubbles] = useState<ChatBubble[]>([
    {
      id: "welcome",
      sender: "agent",
      text: "👑 Simulador WhatsApp IA pronto! Digite \"Oi, quero ver o cardápio\" ou \"Quero 1 frango recheado\" e depois \"confirmar\" para testar o registro automático do pedido e cobrança Pix."
    }
  ]);

  async function sendMessage(textToSend: string, messageType: "text" | "audio" = "text") {
    if (!textToSend.trim() && messageType === "text") return;
    setLoading(true);
    const clientMsg: ChatBubble = {
      id: `c-${Date.now()}`,
      sender: "client",
      text: messageType === "audio" ? "🎤 [Áudio enviado pelo cliente]" : textToSend
    };
    setBubbles((prev) => [...prev, clientMsg]);
    setInput("");

    try {
      const res = await fetch("/api/agent/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, customerName, message: textToSend, messageType })
      });
      const data = await res.json();
      setBubbles((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          sender: "agent",
          text: data.reply || data.error || "Sem resposta",
          mediaUrl: data.mediaUrl,
          meta: data.createdOrder
            ? `Pedido #${data.createdOrder.order_number} criado • Provedor: ${data.providerUsed}`
            : `Provedor: ${data.providerUsed || "local"}`
        }
      ]);
    } catch {
      setBubbles((prev) => [
        ...prev,
        { id: `e-${Date.now()}`, sender: "agent", text: "Erro ao comunicar com /api/agent/chat." }
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="w-full max-w-xl rounded-2xl border border-amber-500/25 bg-[#1B1512] shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        <div className="flex items-center justify-between px-5 py-4 border-b border-amber-500/15 bg-[#231B17]">
          <div className="flex items-center gap-2.5">
            <Bot className="h-5 w-5 text-amber-400" />
            <div>
              <h2 className="font-semibold text-amber-100 text-sm">Simulador WhatsApp + Agente IA</h2>
              <p className="text-[11px] text-stone-400">Testa cardápio, imagem, pedido automático e Pix</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-stone-400 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 px-4 py-2.5 border-b border-amber-500/10 bg-[#171210]">
          <input
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="input-royal text-xs py-1.5"
            placeholder="Nome do cliente"
          />
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="input-royal text-xs py-1.5 font-mono"
            placeholder="Telefone WhatsApp"
          />
        </div>

        <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 space-y-3 bg-[#120E0C]">
          {bubbles.map((b) => (
            <div key={b.id} className={`flex ${b.sender === "client" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[85%] min-w-0 rounded-2xl px-3.5 py-2.5 text-sm whitespace-pre-wrap break-words [overflow-wrap:anywhere] overflow-hidden ${
                  b.sender === "client"
                    ? "bg-emerald-700/90 text-white rounded-br-sm"
                    : "bg-[#261E1A] border border-amber-500/20 text-amber-50 rounded-bl-sm"
                }`}
              >
                {b.mediaUrl && (
                  <img
                    src={b.mediaUrl}
                    alt="Item do cardápio"
                    className="w-full h-36 object-cover rounded-xl mb-2 border border-amber-500/20"
                  />
                )}
                <p className="break-words [overflow-wrap:anywhere]">{b.text}</p>
                {b.meta && (
                  <p className="mt-1.5 text-[10px] text-amber-400/80 flex items-center gap-1">
                    <Sparkles className="h-3 w-3" /> {b.meta}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="px-4 py-2 flex flex-wrap gap-1.5 border-t border-amber-500/10 bg-[#171210]">
          {["Oi, quero ver o cardápio", "Quero 1 frango recheado", "Pode confirmar para entregar no Centro"].map(
            (quick) => (
              <button
                key={quick}
                onClick={() => sendMessage(quick)}
                disabled={loading}
                className="text-[11px] px-2.5 py-1 rounded-full border border-amber-500/25 text-amber-300 hover:bg-amber-500/15"
              >
                {quick}
              </button>
            )
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="p-3 border-t border-amber-500/15 bg-[#1B1512] flex items-center gap-2"
        >
          <button
            type="button"
            onClick={() => sendMessage("", "audio")}
            disabled={loading}
            className="p-2.5 rounded-xl border border-amber-500/20 text-amber-300 hover:bg-amber-500/10"
            title="Simular áudio"
          >
            <Mic className="h-4 w-4" />
          </button>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Digite como cliente no WhatsApp..."
            className="input-royal flex-1"
          />
          <button type="submit" disabled={loading} className="btn-gold px-3.5">
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
