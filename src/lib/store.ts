import {
  BotSettings,
  CardTerminal,
  DeliveryFee,
  DeliveryRecord,
  DriverProfile,
  MenuItem,
  Order,
  PaymentMode,
  PaymentRecord,
  ThankYouLog,
  WhatsAppMessage
} from "@/types";

export interface AppDatabase {
  nextOrderNumber: number;
  menuItems: MenuItem[];
  deliveryFees: DeliveryFee[];
  drivers: DriverProfile[];
  terminals: CardTerminal[];
  orders: Order[];
  payments: PaymentRecord[];
  deliveries: DeliveryRecord[];
  messages: WhatsAppMessage[];
  settings: BotSettings;
  thankYouLogs: ThankYouLog[];
}

function nowIso(minutesAgo = 0) {
  return new Date(Date.now() - minutesAgo * 60_000).toISOString();
}

export function generatePixPayload(orderNumber: number, amount: number, receiver = "RAINHA DO FRANGAO") {
  const cleanAmount = amount.toFixed(2);
  const txid = `RF${orderNumber}${Date.now().toString().slice(-4)}`;
  return `00020126580014BR.GOV.BCB.PIX0136pix@rainhadofrangao.com.br520400005303986540${cleanAmount.length}${cleanAmount}5802BR5917${receiver.slice(0, 17)}6009SAO PAULO62120508${txid}6304A1B2`;
}

export function renderThankYouTemplate(
  template: string,
  params: { nome_cliente: string; numero_pedido: number; nome_loja: string }
) {
  return template
    .replaceAll("{nome_cliente}", params.nome_cliente)
    .replaceAll("{numero_pedido}", String(params.numero_pedido))
    .replaceAll("{nome_loja}", params.nome_loja);
}

function createInitialDb(): AppDatabase {
  const menuItems: MenuItem[] = [
    {
      id: "item-1",
      name: "Frango Assado Tradicional",
      description: "Frango inteiro assado na brasa com tempero secreto da Rainha, pele dourada e crocante.",
      category: "Frangos Assados",
      price: 49.9,
      image_url: "https://images.unsplash.com/photo-1598103442097-8b74394b95c6?auto=format&fit=crop&w=800&q=80",
      available: true,
      featured: true,
      sort_order: 1
    },
    {
      id: "item-2",
      name: "Frango Recheado com Farofa de Bacon",
      description: "Nosso campeão de vendas! Recheado com farofa artesanal de bacon e temperos frescos.",
      category: "Frangos Assados",
      price: 59.9,
      image_url: "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?auto=format&fit=crop&w=800&q=80",
      available: true,
      featured: true,
      sort_order: 2
    },
    {
      id: "item-3",
      name: "Meio Frango na Brasa",
      description: "Porção ideal para 2 pessoas, acompanhado de molho da casa.",
      category: "Frangos Assados",
      price: 29.9,
      image_url: "https://images.unsplash.com/photo-1527477396000-e27163b481c2?auto=format&fit=crop&w=800&q=80",
      available: true,
      sort_order: 3
    },
    {
      id: "item-4",
      name: "Costelinha Suína ao Barbecue (500g)",
      description: "Assada lentamente até desmanchar, finalizada com molho barbecue artesanal.",
      category: "Carnes & Cortes",
      price: 44.9,
      image_url: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80",
      available: true,
      sort_order: 4
    },
    {
      id: "item-5",
      name: "Maionese Caseira da Rainha (500g)",
      description: "Batata macia, cenoura, ovos e maionese artesanal super cremosa.",
      category: "Acompanhamentos",
      price: 16.0,
      image_url: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80",
      available: true,
      sort_order: 5
    },
    {
      id: "item-6",
      name: "Farofa Crocante Especial (300g)",
      description: "Farinha biju tostada na manteiga com calabresa, bacon e cebola dourada.",
      category: "Acompanhamentos",
      price: 12.0,
      image_url: "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=800&q=80",
      available: true,
      sort_order: 6
    },
    {
      id: "item-7",
      name: "Coca-Cola 2 Litros Gelada",
      description: "Refrigerante 2L bem gelado para acompanhar o almoço em família.",
      category: "Bebidas",
      price: 14.0,
      image_url: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=800&q=80",
      available: true,
      sort_order: 7
    }
  ];

  const deliveryFees: DeliveryFee[] = [
    {
      id: "fee-1",
      name: "Retirada no Balcão",
      fee_type: "pickup",
      region_or_rule: "Retirar na loja (Av. Principal, 450)",
      fee: 0,
      estimated_minutes: 15,
      active: true
    },
    {
      id: "fee-2",
      name: "Centro e Vila Nova",
      fee_type: "neighborhood",
      region_or_rule: "Centro, Vila Nova, Jardim América",
      fee: 6.0,
      estimated_minutes: 30,
      active: true
    },
    {
      id: "fee-3",
      name: "Bairros Adjacentes (até 6 km)",
      fee_type: "distance",
      region_or_rule: "3 km a 6 km da loja",
      fee: 10.0,
      estimated_minutes: 40,
      active: true
    },
    {
      id: "fee-4",
      name: "Taxa Fixa Padrão",
      fee_type: "fixed",
      region_or_rule: "Demais bairros da cidade",
      fee: 12.0,
      estimated_minutes: 45,
      active: true
    }
  ];

  const drivers: DriverProfile[] = [
    {
      id: "drv-1",
      name: "Carlos Motoboy",
      email: "carlos@rainhadofrangao.com.br",
      phone: "5511988881111",
      vehicle: "Honda CG 160 • Placa RNF-1020",
      password: "1234",
      active: true,
      deliveredToday: 6
    },
    {
      id: "drv-2",
      name: "Rafael Entregas",
      email: "rafael@rainhadofrangao.com.br",
      phone: "5511977772222",
      vehicle: "Yamaha Factor 150 • Placa FRG-4455",
      password: "1234",
      active: true,
      deliveredToday: 4
    }
  ];

  const orders: Order[] = [
    {
      id: "ord-1001",
      order_number: 1001,
      customer_name: "Mariana Silva",
      customer_phone: "5511991234567",
      customer_address: "Rua das Palmeiras, 210 - Apto 32",
      neighborhood: "Centro",
      fulfillment_type: "delivery",
      status: "em_preparo",
      source: "whatsapp_ia",
      items: [
        { id: "oi-1", menu_item_id: "item-2", name: "Frango Recheado com Farofa de Bacon", quantity: 1, unit_price: 59.9, total_price: 59.9 },
        { id: "oi-2", menu_item_id: "item-5", name: "Maionese Caseira da Rainha (500g)", quantity: 1, unit_price: 16.0, total_price: 16.0 }
      ],
      subtotal: 75.9,
      delivery_fee: 6.0,
      total: 81.9,
      payment_mode: "maneira_1_gateway",
      payment_method: "pix_dinamico",
      payment_status: "pago",
      notes: "Caprichar no molho da casa",
      thank_you_sent: false,
      created_at: nowIso(28),
      updated_at: nowIso(15)
    },
    {
      id: "ord-1002",
      order_number: 1002,
      customer_name: "Roberto Almeida",
      customer_phone: "5511994567890",
      customer_address: "Av. Brasil, 890 - Casa 2",
      neighborhood: "Vila Nova",
      fulfillment_type: "delivery",
      status: "em_entrega",
      source: "whatsapp_ia",
      items: [
        { id: "oi-3", menu_item_id: "item-1", name: "Frango Assado Tradicional", quantity: 1, unit_price: 49.9, total_price: 49.9 },
        { id: "oi-4", menu_item_id: "item-7", name: "Coca-Cola 2 Litros Gelada", quantity: 1, unit_price: 14.0, total_price: 14.0 }
      ],
      subtotal: 63.9,
      delivery_fee: 6.0,
      total: 69.9,
      payment_mode: "maneira_2_manual",
      payment_method: "dinheiro",
      payment_status: "pendente",
      change_for: 100,
      notes: "Troco para R$ 100,00. Tocar interfone 2.",
      thank_you_sent: false,
      driver_id: "drv-1",
      driver_name: "Carlos Motoboy",
      created_at: nowIso(45),
      updated_at: nowIso(10)
    },
    {
      id: "ord-1003",
      order_number: 1003,
      customer_name: "Fernanda Costa",
      customer_phone: "5511982223344",
      customer_address: "Rua São José, 55",
      neighborhood: "Jardim América",
      fulfillment_type: "delivery",
      status: "aguardando_pagamento",
      source: "whatsapp_ia",
      items: [
        { id: "oi-5", menu_item_id: "item-4", name: "Costelinha Suína ao Barbecue (500g)", quantity: 1, unit_price: 44.9, total_price: 44.9 },
        { id: "oi-6", menu_item_id: "item-6", name: "Farofa Crocante Especial (300g)", quantity: 1, unit_price: 12.0, total_price: 12.0 }
      ],
      subtotal: 56.9,
      delivery_fee: 6.0,
      total: 62.9,
      payment_mode: "maneira_1_gateway",
      payment_method: "pix_dinamico",
      payment_status: "pendente",
      notes: "Sem cebola na farofa se possível",
      thank_you_sent: false,
      created_at: nowIso(12),
      updated_at: nowIso(12)
    },
    {
      id: "ord-1004",
      order_number: 1004,
      customer_name: "João Pedro Mendes",
      customer_phone: "5511997778899",
      customer_address: "Retirada no Balcão",
      neighborhood: "Balcão",
      fulfillment_type: "pickup",
      status: "entregue",
      source: "manual",
      items: [
        { id: "oi-7", menu_item_id: "item-1", name: "Frango Assado Tradicional", quantity: 2, unit_price: 49.9, total_price: 99.8 }
      ],
      subtotal: 99.8,
      delivery_fee: 0,
      total: 99.8,
      payment_mode: "maneira_1_gateway",
      payment_method: "pix_dinamico",
      payment_status: "pago",
      notes: "Retirou às 11h40",
      thank_you_sent: true,
      created_at: nowIso(95),
      updated_at: nowIso(60)
    }
  ];

  const payments: PaymentRecord[] = [
    {
      id: "pay-1",
      order_id: "ord-1001",
      order_number: 1001,
      customer_name: "Mariana Silva",
      customer_phone: "5511991234567",
      mode: "maneira_1_gateway",
      method: "pix_dinamico",
      amount: 81.9,
      status: "pago",
      gateway_provider: "mercadopago",
      gateway_payment_id: "MP-88920144",
      pix_copy_paste: generatePixPayload(1001, 81.9),
      payment_url: "https://pagar.rainhadofrangao.com.br/pix/1001",
      sent_via_whatsapp: true,
      paid_at: nowIso(22),
      created_at: nowIso(27)
    },
    {
      id: "pay-2",
      order_id: "ord-1002",
      order_number: 1002,
      customer_name: "Roberto Almeida",
      customer_phone: "5511994567890",
      mode: "maneira_2_manual",
      method: "dinheiro",
      amount: 69.9,
      status: "pendente",
      gateway_provider: "manual",
      change_for: 100,
      sent_via_whatsapp: true,
      created_at: nowIso(44)
    },
    {
      id: "pay-3",
      order_id: "ord-1003",
      order_number: 1003,
      customer_name: "Fernanda Costa",
      customer_phone: "5511982223344",
      mode: "maneira_1_gateway",
      method: "pix_dinamico",
      amount: 62.9,
      status: "pendente",
      gateway_provider: "mercadopago",
      gateway_payment_id: "MP-88920999",
      pix_copy_paste: generatePixPayload(1003, 62.9),
      payment_url: "https://pagar.rainhadofrangao.com.br/pix/1003",
      sent_via_whatsapp: true,
      created_at: nowIso(11)
    },
    {
      id: "pay-4",
      order_id: "ord-1004",
      order_number: 1004,
      customer_name: "João Pedro Mendes",
      customer_phone: "5511997778899",
      mode: "maneira_1_gateway",
      method: "pix_dinamico",
      amount: 99.8,
      status: "pago",
      gateway_provider: "mercadopago",
      gateway_payment_id: "MP-88918550",
      pix_copy_paste: generatePixPayload(1004, 99.8),
      sent_via_whatsapp: true,
      paid_at: nowIso(88),
      created_at: nowIso(94)
    }
  ];

  const deliveries: DeliveryRecord[] = [
    {
      id: "del-1",
      order_id: "ord-1002",
      order_number: 1002,
      customer_name: "Roberto Almeida",
      customer_phone: "5511994567890",
      customer_address: "Av. Brasil, 890 - Casa 2",
      neighborhood: "Vila Nova",
      items_summary: "1x Frango Assado Tradicional, 1x Coca-Cola 2L",
      notes: "Troco para R$ 100,00. Tocar interfone 2.",
      amount_to_collect: 69.9,
      payment_status: "pendente",
      payment_method: "dinheiro",
      change_for: 100,
      driver_id: "drv-1",
      driver_name: "Carlos Motoboy",
      status: "saiu_para_entrega",
      assigned_at: nowIso(18),
      dispatched_at: nowIso(10)
    },
    {
      id: "del-2",
      order_id: "ord-1001",
      order_number: 1001,
      customer_name: "Mariana Silva",
      customer_phone: "5511991234567",
      customer_address: "Rua das Palmeiras, 210 - Apto 32",
      neighborhood: "Centro",
      items_summary: "1x Frango Recheado com Farofa de Bacon, 1x Maionese 500g",
      notes: "Caprichar no molho da casa",
      amount_to_collect: 0,
      payment_status: "pago",
      payment_method: "pix_dinamico",
      driver_id: null,
      driver_name: null,
      status: "aguardando_atribuicao"
    }
  ];

  const settings: BotSettings = {
    store_name: "Rainha do Frangão",
    ai_provider: (process.env.AI_PROVIDER as "gemini" | "openai") || "gemini",
    ai_model: process.env.GEMINI_MODEL || "gemini-2.0-flash",
    ai_max_tokens: 450,
    whatsapp_provider: "evolution_api",
    whatsapp_api_url: process.env.WHATSAPP_API_URL || "",
    whatsapp_instance: process.env.WHATSAPP_INSTANCE || "rainha-do-frangao",
    whatsapp_connected: Boolean(process.env.WHATSAPP_API_URL),
    preferred_payment_mode: "maneira_1_gateway",
    gateway_provider: "mercadopago",
    static_pix_key: process.env.STATIC_PIX_KEY || "pix@rainhadofrangao.com.br",
    static_pix_receiver: "Rainha do Frangão",
    thank_you_auto_trigger: true,
    thank_you_template:
      "👑 Olá, {nome_cliente}! Muito obrigado por pedir na {nome_loja}! Seu pedido #{numero_pedido} foi concluído com sucesso. Esperamos que esteja delicioso! 🍗🔥 Se puder, responda de 1 a 5 estrelas para avaliar nosso atendimento."
  };

  const thankYouLogs: ThankYouLog[] = [
    {
      id: "ty-1",
      order_id: "ord-1004",
      order_number: 1004,
      customer_name: "João Pedro Mendes",
      customer_phone: "5511997778899",
      message: renderThankYouTemplate(settings.thank_you_template, {
        nome_cliente: "João Pedro Mendes",
        numero_pedido: 1004,
        nome_loja: settings.store_name
      }),
      trigger_type: "automatico",
      rating: 5,
      feedback: "Frango super suculento e quentinho! Atendimento nota 10.",
      sent_at: nowIso(58)
    }
  ];

  const messages: WhatsAppMessage[] = [
    {
      id: "msg-1",
      customer_phone: "5511991234567",
      customer_name: "Mariana Silva",
      direction: "inbound",
      message_type: "text",
      content: "Oi! Quero 1 frango recheado e 1 maionese para entregar no Centro.",
      created_at: nowIso(30)
    },
    {
      id: "msg-2",
      customer_phone: "5511991234567",
      customer_name: "Mariana Silva",
      direction: "outbound",
      message_type: "payment",
      content:
        "👑 Pedido #1001 confirmado! Total: R$ 81,90 (inclui taxa Centro R$ 6,00). Segue seu Pix Dinâmico para agilizar o preparo!",
      order_id: "ord-1001",
      created_at: nowIso(27)
    }
  ];

  const terminals: CardTerminal[] = [
    {
      id: "term-1",
      name: "Point Pro Balcão",
      provider: "Mercado Pago Point",
      usage: "balcao",
      debit_fee: 1.99,
      credit_fee: 4.74,
      active: true
    },
    {
      id: "term-2",
      name: "Ton Motoboy 01",
      provider: "Ton / Stone",
      usage: "delivery",
      debit_fee: 1.39,
      credit_fee: 3.19,
      active: true
    }
  ];

  return {
    nextOrderNumber: 1005,
    menuItems,
    deliveryFees,
    drivers,
    terminals,
    orders,
    payments,
    deliveries,
    messages,
    settings,
    thankYouLogs
  };
}

const globalForDb = globalThis as unknown as { __rainhaDb?: AppDatabase };

export function getDb(): AppDatabase {
  if (!globalForDb.__rainhaDb) {
    globalForDb.__rainhaDb = createInitialDb();
  }
  return globalForDb.__rainhaDb;
}

export function triggerThankYouForOrder(
  order: Order,
  triggerType: "automatico" | "manual" = "automatico"
): ThankYouLog | null {
  const db = getDb();
  if (triggerType === "automatico" && (!db.settings.thank_you_auto_trigger || order.thank_you_sent)) {
    return null;
  }

  const message = renderThankYouTemplate(db.settings.thank_you_template, {
    nome_cliente: order.customer_name,
    numero_pedido: order.order_number,
    nome_loja: db.settings.store_name
  });

  const log: ThankYouLog = {
    id: `ty-${Date.now()}`,
    order_id: order.id,
    order_number: order.order_number,
    customer_name: order.customer_name,
    customer_phone: order.customer_phone,
    message,
    trigger_type: triggerType,
    rating: null,
    feedback: "",
    sent_at: new Date().toISOString()
  };

  order.thank_you_sent = true;
  db.thankYouLogs.unshift(log);
  db.messages.unshift({
    id: `msg-${Date.now()}`,
    customer_phone: order.customer_phone,
    customer_name: order.customer_name,
    direction: "outbound",
    message_type: "thank_you",
    content: message,
    order_id: order.id,
    created_at: new Date().toISOString()
  });

  return log;
}

export function createPaymentForOrder(
  order: Order,
  preferredMode?: PaymentMode
): PaymentRecord {
  const db = getDb();
  const mode = preferredMode || db.settings.preferred_payment_mode;
  const isGateway = mode === "maneira_1_gateway";

  const payment: PaymentRecord = {
    id: `pay-${Date.now()}`,
    order_id: order.id,
    order_number: order.order_number,
    customer_name: order.customer_name,
    customer_phone: order.customer_phone,
    mode,
    method: isGateway ? "pix_dinamico" : order.payment_method || "pix_estatico",
    amount: order.total,
    status: "pendente",
    gateway_provider: isGateway ? db.settings.gateway_provider : "manual",
    gateway_payment_id: isGateway ? `GW-${Date.now().toString().slice(-8)}` : undefined,
    pix_copy_paste: isGateway
      ? generatePixPayload(order.order_number, order.total, db.settings.store_name.toUpperCase())
      : db.settings.static_pix_key,
    payment_url: isGateway
      ? `${process.env.NEXT_PUBLIC_APP_URL || "https://rainhadofrangao.com.br"}/pagar/${order.order_number}`
      : undefined,
    change_for: order.change_for,
    sent_via_whatsapp: true,
    created_at: new Date().toISOString()
  };

  db.payments.unshift(payment);
  return payment;
}
