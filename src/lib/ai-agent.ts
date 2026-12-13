import { createPaymentForOrder, getDb } from "@/lib/store";
import { MenuItem, Order } from "@/types";

export interface AgentChatInput {
  phone: string;
  customerName?: string;
  message: string;
  messageType?: "text" | "audio";
}

export interface AgentChatResponse {
  reply: string;
  mediaUrl?: string;
  providerUsed: "gemini" | "openai" | "local_smart_fallback";
  createdOrder?: Order | null;
  pixCode?: string;
}

let cachedMenuPrompt = "";
let cachedMenuTimestamp = 0;

function getCompactMenuPrompt(): string {
  const now = Date.now();
  if (cachedMenuPrompt && now - cachedMenuTimestamp < 30_000) {
    return cachedMenuPrompt;
  }
  const db = getDb();
  const items = db.menuItems
    .filter((i) => i.available)
    .map((i) => `- ${i.name} (${i.category}): R$ ${i.price.toFixed(2)}`)
    .join("\n");
  const fees = db.deliveryFees
    .filter((f) => f.active)
    .map((f) => `- ${f.name}: R$ ${f.fee.toFixed(2)} (${f.region_or_rule})`)
    .join("\n");

  cachedMenuPrompt = `CARDÁPIO ATIVO:\n${items}\n\nTAXAS DE ENTREGA:\n${fees}`;
  cachedMenuTimestamp = now;
  return cachedMenuPrompt;
}

function buildSystemPrompt(): string {
  const db = getDb();
  const paymentPref =
    db.settings.preferred_payment_mode === "maneira_1_gateway"
      ? "Maneira 1 (Pix Dinâmico automático via Gateway)"
      : `Maneira 2 (Pix Copia e Cola chave ${db.settings.static_pix_key}, Cartão na entrega ou Dinheiro com troco)`;

  return `Você é a atendente oficial da ${db.settings.store_name} no WhatsApp.
Seja simpática, direta e use emojis com moderação (👑🍗🔥).
Regras:
1. Apresente a Rainha do Frangão e o cardápio quando o cliente pedir ou saudar.
2. Ouça o pedido, sugira 1 acompanhamento (ex: Maionese Caseira ou Farofa Especial) e SEMPRE pergunte o que mais o cliente precisa antes de fechar.
3. Quando o cliente confirmar o pedido e informar endereço/retirada, informe o resumo com taxa de entrega, total e a forma de pagamento padrão: ${paymentPref}.
4. Seja concisa (máx 120 palavras) para economizar tokens.
${getCompactMenuPrompt()}`;
}

async function callGemini(systemPrompt: string, historyText: string, userMessage: string, maxTokens: number) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  const model = process.env.GEMINI_MODEL || "gemini-2.0-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [{ text: `${systemPrompt}\n\nHISTÓRICO:\n${historyText}\n\nCLIENTE: ${userMessage}` }]
        }
      ],
      generationConfig: { maxOutputTokens: maxTokens, temperature: 0.4 }
    })
  });

  if (!res.ok) return null;
  const data = await res.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
}

async function callOpenAI(systemPrompt: string, historyText: string, userMessage: string, maxTokens: number) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      max_tokens: maxTokens,
      temperature: 0.4,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `HISTÓRICO:\n${historyText}\n\nCLIENTE: ${userMessage}` }
      ]
    })
  });

  if (!res.ok) return null;
  const data = await res.json();
  return data?.choices?.[0]?.message?.content?.trim() || null;
}

function findMentionedItems(text: string, menu: MenuItem[]): MenuItem[] {
  const lower = text.toLowerCase();
  return menu.filter((item) => {
    const words = item.name.toLowerCase().split(" ").filter((w) => w.length > 3);
    return words.some((w) => lower.includes(w));
  });
}

export async function runWhatsAppAgent(input: AgentChatInput): Promise<AgentChatResponse> {
  const db = getDb();
  const phone = input.phone.replace(/\D/g, "") || "5511999990000";
  const customerName = input.customerName || "Cliente WhatsApp";

  // Registrar mensagem recebida
  db.messages.unshift({
    id: `msg-in-${Date.now()}`,
    customer_phone: phone,
    customer_name: customerName,
    direction: "inbound",
    message_type: input.messageType || "text",
    content: input.message,
    created_at: new Date().toISOString()
  });

  if (input.messageType === "audio") {
    const audioReply =
      "👑 Recebi seu áudio aqui na Rainha do Frangão! Para agilizar seu atendimento sem erro no pedido, pode me mandar em texto qual frango ou acompanhamento você deseja? 🍗";
    db.messages.unshift({
      id: `msg-out-${Date.now()}`,
      customer_phone: phone,
      customer_name: customerName,
      direction: "outbound",
      message_type: "text",
      content: audioReply,
      created_at: new Date().toISOString()
    });
    return { reply: audioReply, providerUsed: "local_smart_fallback" };
  }

  const recentHistory = db.messages
    .filter((m) => m.customer_phone === phone)
    .slice(0, 6)
    .reverse()
    .map((m) => `${m.direction === "inbound" ? "Cliente" : "Rainha"}: ${m.content}`)
    .join("\n");

  const systemPrompt = buildSystemPrompt();
  let aiText: string | null = null;
  let providerUsed: AgentChatResponse["providerUsed"] = "local_smart_fallback";

  if (db.settings.ai_provider === "gemini") {
    aiText = await callGemini(systemPrompt, recentHistory, input.message, db.settings.ai_max_tokens);
    if (aiText) providerUsed = "gemini";
  } else {
    aiText = await callOpenAI(systemPrompt, recentHistory, input.message, db.settings.ai_max_tokens);
    if (aiText) providerUsed = "openai";
  }

  const lower = input.message.toLowerCase();
  const availableMenu = db.menuItems.filter((i) => i.available);
  const featuredItem = availableMenu.find((i) => i.featured) || availableMenu[0];
  let createdOrder: Order | null = null;
  let pixCode: string | undefined;
  let mediaUrl: string | undefined;

  // Detectar confirmação de pedido para registrar automaticamente no sistema
  const isConfirming =
    lower.includes("confirmar") ||
    lower.includes("fechar") ||
    lower.includes("pode mandar") ||
    lower.includes("finalizar");

  if (isConfirming) {
    const mentioned = findMentionedItems(recentHistory + " " + input.message, availableMenu);
    const chosen = mentioned.length > 0 ? mentioned.slice(0, 2) : [availableMenu[0]];
    const defaultFee = db.deliveryFees.find((f) => f.fee_type === "neighborhood" && f.active) || db.deliveryFees[0];
    const subtotal = chosen.reduce((acc, item) => acc + item.price, 0);
    const deliveryFee = lower.includes("retirar") || lower.includes("balcão") ? 0 : defaultFee?.fee || 6;
    const total = subtotal + deliveryFee;

    const orderNumber = db.nextOrderNumber++;
    createdOrder = {
      id: `ord-${orderNumber}`,
      order_number: orderNumber,
      customer_name: customerName,
      customer_phone: phone,
      customer_address: lower.includes("retirar") ? "Retirada no Balcão" : "Endereço informado no WhatsApp",
      neighborhood: defaultFee?.name || "Centro",
      fulfillment_type: lower.includes("retirar") ? "pickup" : "delivery",
      status: "aguardando_pagamento",
      source: "whatsapp_ia",
      items: chosen.map((item, idx) => ({
        id: `oi-${orderNumber}-${idx}`,
        menu_item_id: item.id,
        name: item.name,
        quantity: 1,
        unit_price: item.price,
        total_price: item.price
      })),
      subtotal,
      delivery_fee: deliveryFee,
      total,
      payment_mode: db.settings.preferred_payment_mode,
      payment_method: db.settings.preferred_payment_mode === "maneira_1_gateway" ? "pix_dinamico" : "pix_estatico",
      payment_status: "pendente",
      notes: "Pedido registrado automaticamente pelo Agente IA no WhatsApp",
      thank_you_sent: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    db.orders.unshift(createdOrder);
    const payment = createPaymentForOrder(createdOrder);
    pixCode = payment.pix_copy_paste;

    if (createdOrder.fulfillment_type === "delivery") {
      db.deliveries.unshift({
        id: `del-${orderNumber}`,
        order_id: createdOrder.id,
        order_number: orderNumber,
        customer_name: createdOrder.customer_name,
        customer_phone: createdOrder.customer_phone,
        customer_address: createdOrder.customer_address,
        neighborhood: createdOrder.neighborhood,
        items_summary: createdOrder.items.map((i) => `${i.quantity}x ${i.name}`).join(", "),
        notes: createdOrder.notes,
        amount_to_collect: createdOrder.total,
        payment_status: "pendente",
        payment_method: createdOrder.payment_method,
        status: "aguardando_atribuicao"
      });
    }

    if (!aiText) {
      const paymentText =
        db.settings.preferred_payment_mode === "maneira_1_gateway"
          ? `💳 *Pix Dinâmico (Maneira 1):*\n\`${pixCode}\`\nAssim que o pagamento cair, já colocamos na brasa! 🔥`
          : `💳 *Pix Copia e Cola (Maneira 2):* ${db.settings.static_pix_key}\nOu se preferir, pague na entrega (Cartão ou Dinheiro).`;

      aiText = `👑 Pedido *#${orderNumber}* registrado com sucesso na *${db.settings.store_name}*!\n\n` +
        createdOrder.items.map((i) => `• ${i.quantity}x ${i.name} — R$ ${i.total_price.toFixed(2)}`).join("\n") +
        `\n🚚 Taxa de entrega: R$ ${deliveryFee.toFixed(2)}\n💰 *Total: R$ ${total.toFixed(2)}*\n\n${paymentText}`;
    }
  } else if (!aiText) {
    // Fallback inteligente sem precisar de chave API para testar localmente
    if (lower.includes("cardapio") || lower.includes("cardápio") || lower.includes("oi") || lower.includes("olá") || lower.includes("bom dia")) {
      mediaUrl = featuredItem?.image_url;
      aiText =
        `👑 Olá! Seja bem-vindo(a) à *${db.settings.store_name}*! 🍗🔥\n\nNosso cardápio de hoje:\n` +
        availableMenu
          .slice(0, 6)
          .map((i) => `• *${i.name}* — R$ ${i.price.toFixed(2)}`)
          .join("\n") +
        `\n\nQual vai ser o seu pedido hoje? Se quiser, temos nossa *Maionese Caseira (R$ 16,00)* e *Farofa Crocante (R$ 12,00)* saindo fresquinhas!`;
    } else {
      const mentioned = findMentionedItems(input.message, availableMenu);
      if (mentioned.length > 0) {
        mediaUrl = mentioned[0].image_url;
        aiText =
          `Ótima escolha! Anotei aqui:\n` +
          mentioned.map((i) => `• 1x *${i.name}* (R$ ${i.price.toFixed(2)})`).join("\n") +
          `\n\nGostaria de adicionar uma *Maionese Caseira (R$ 16,00)* ou *Coca-Cola 2L (R$ 14,00)*? O que mais você precisa hoje? Quando estiver pronto, diga *"confirmar"* junto com seu endereço (ou *"retirar"*). 👑`;
      } else {
        aiText =
          `Entendi! Aqui na *${db.settings.store_name}* temos Frango Assado Tradicional (R$ 49,90), Frango Recheado com Farofa (R$ 59,90) e Costelinha ao Barbecue (R$ 44,90). Qual deles você gostaria de pedir? 🍗`;
      }
    }
  }

  db.messages.unshift({
    id: `msg-out-${Date.now()}`,
    customer_phone: phone,
    customer_name: customerName,
    direction: "outbound",
    message_type: createdOrder ? "payment" : mediaUrl ? "image" : "text",
    content: aiText,
    media_url: mediaUrl,
    order_id: createdOrder?.id,
    created_at: new Date().toISOString()
  });

  return {
    reply: aiText,
    mediaUrl,
    providerUsed,
    createdOrder,
    pixCode
  };
}
