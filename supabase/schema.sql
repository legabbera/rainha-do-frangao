-- ============================================================================
-- RAINHA DO FRANGÃO — SCHEMA SUPABASE (PostgreSQL + Auth + Storage + RLS)
-- Execute no SQL Editor do seu projeto Supabase
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. PROFILES (Gestores e Entregadores vinculados ao auth.users ou acesso local)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  role TEXT NOT NULL CHECK (role IN ('admin', 'attendant', 'delivery')) DEFAULT 'attendant',
  vehicle TEXT,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. MENU_ITEMS (Cardápio dinâmico com imagem otimizada para WhatsApp)
CREATE TABLE IF NOT EXISTS public.menu_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  category TEXT NOT NULL DEFAULT 'Frangos Assados',
  price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  image_url TEXT DEFAULT '',
  available BOOLEAN NOT NULL DEFAULT TRUE,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. DELIVERY_FEES (Taxas de entrega: fixa, bairro, faixa de distância ou retirada)
CREATE TABLE IF NOT EXISTS public.delivery_fees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  fee_type TEXT NOT NULL CHECK (fee_type IN ('fixed', 'neighborhood', 'distance', 'pickup')) DEFAULT 'neighborhood',
  region_or_rule TEXT DEFAULT '',
  fee NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (fee >= 0),
  estimated_minutes INT NOT NULL DEFAULT 35,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. ORDERS (Pedidos recebidos via WhatsApp IA ou balcão/manual)
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number SERIAL UNIQUE,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_address TEXT DEFAULT '',
  neighborhood TEXT DEFAULT '',
  fulfillment_type TEXT NOT NULL CHECK (fulfillment_type IN ('delivery', 'pickup')) DEFAULT 'delivery',
  status TEXT NOT NULL CHECK (status IN ('novo', 'aguardando_pagamento', 'em_preparo', 'em_entrega', 'entregue', 'cancelado')) DEFAULT 'novo',
  source TEXT NOT NULL CHECK (source IN ('whatsapp_ia', 'manual', 'balcao')) DEFAULT 'whatsapp_ia',
  subtotal NUMERIC(10, 2) NOT NULL DEFAULT 0,
  delivery_fee NUMERIC(10, 2) NOT NULL DEFAULT 0,
  total NUMERIC(10, 2) NOT NULL DEFAULT 0,
  payment_mode TEXT NOT NULL CHECK (payment_mode IN ('maneira_1_gateway', 'maneira_2_manual')) DEFAULT 'maneira_1_gateway',
  payment_method TEXT NOT NULL DEFAULT 'pix',
  payment_status TEXT NOT NULL CHECK (payment_status IN ('pendente', 'pago', 'expirado', 'cancelado')) DEFAULT 'pendente',
  change_for NUMERIC(10, 2),
  notes TEXT DEFAULT '',
  thank_you_sent BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. ORDER_ITEMS (Itens de cada pedido)
CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  menu_item_id UUID REFERENCES public.menu_items(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  quantity INT NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(10, 2) NOT NULL,
  total_price NUMERIC(10, 2) NOT NULL,
  notes TEXT DEFAULT ''
);

-- 6. PAYMENTS (Cobranças - Maneira 1 preferencial via Gateway e Maneira 2 manual)
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  mode TEXT NOT NULL CHECK (mode IN ('maneira_1_gateway', 'maneira_2_manual')) DEFAULT 'maneira_1_gateway',
  method TEXT NOT NULL CHECK (method IN ('pix_dinamico', 'link_pagamento', 'pix_estatico', 'cartao_entrega', 'dinheiro')) DEFAULT 'pix_dinamico',
  amount NUMERIC(10, 2) NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pendente', 'pago', 'expirado', 'cancelado')) DEFAULT 'pendente',
  gateway_provider TEXT DEFAULT 'mercadopago',
  gateway_payment_id TEXT,
  pix_copy_paste TEXT,
  payment_url TEXT,
  change_for NUMERIC(10, 2),
  sent_via_whatsapp BOOLEAN NOT NULL DEFAULT FALSE,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. DELIVERIES (Atribuição e baixa de entregas pelo entregador)
CREATE TABLE IF NOT EXISTS public.deliveries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID UNIQUE NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  driver_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  driver_name TEXT,
  status TEXT NOT NULL CHECK (status IN ('aguardando_atribuicao', 'atribuido', 'saiu_para_entrega', 'entregue')) DEFAULT 'aguardando_atribuicao',
  assigned_at TIMESTAMPTZ,
  dispatched_at TIMESTAMPTZ,
  delivered_at TIMESTAMPTZ,
  delivery_notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. WHATSAPP_MESSAGES (Histórico de atendimento + memória do Agente de IA)
CREATE TABLE IF NOT EXISTS public.whatsapp_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_phone TEXT NOT NULL,
  customer_name TEXT DEFAULT '',
  direction TEXT NOT NULL CHECK (direction IN ('inbound', 'outbound')),
  message_type TEXT NOT NULL CHECK (message_type IN ('text', 'image', 'audio', 'payment', 'thank_you')) DEFAULT 'text',
  content TEXT NOT NULL,
  media_url TEXT,
  order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. BOT_SETTINGS (Configuração global: IA Gemini/OpenAI, WhatsApp, Pagamentos, Agradecimento)
CREATE TABLE IF NOT EXISTS public.bot_settings (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  store_name TEXT NOT NULL DEFAULT 'Rainha do Frangão',
  ai_provider TEXT NOT NULL CHECK (ai_provider IN ('gemini', 'openai')) DEFAULT 'gemini',
  ai_model TEXT NOT NULL DEFAULT 'gemini-2.0-flash',
  ai_max_tokens INT NOT NULL DEFAULT 450,
  whatsapp_provider TEXT NOT NULL DEFAULT 'evolution_api',
  whatsapp_api_url TEXT DEFAULT '',
  whatsapp_instance TEXT DEFAULT 'rainha-do-frangao',
  whatsapp_connected BOOLEAN NOT NULL DEFAULT FALSE,
  preferred_payment_mode TEXT NOT NULL CHECK (preferred_payment_mode IN ('maneira_1_gateway', 'maneira_2_manual')) DEFAULT 'maneira_1_gateway',
  gateway_provider TEXT NOT NULL DEFAULT 'mercadopago',
  static_pix_key TEXT DEFAULT 'pix@rainhadofrangao.com.br',
  static_pix_receiver TEXT DEFAULT 'Rainha do Frangão',
  thank_you_auto_trigger BOOLEAN NOT NULL DEFAULT TRUE,
  thank_you_template TEXT NOT NULL DEFAULT '👑 Olá, {nome_cliente}! Muito obrigado por pedir na {nome_loja}! Seu pedido #{numero_pedido} foi concluído com sucesso. Esperamos que esteja delicioso! Se puder, responda de 1 a 5 estrelas para avaliar nosso atendimento. 🍗🔥',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. THANK_YOU_LOGS (Pós-venda e avaliações de clientes)
CREATE TABLE IF NOT EXISTS public.thank_you_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL,
  order_number INT,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  message TEXT NOT NULL,
  trigger_type TEXT NOT NULL CHECK (trigger_type IN ('automatico', 'manual')) DEFAULT 'automatico',
  rating INT CHECK (rating >= 1 AND rating <= 5),
  feedback TEXT DEFAULT '',
  sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_phone ON public.orders(customer_phone);
CREATE INDEX IF NOT EXISTS idx_whatsapp_phone ON public.whatsapp_messages(customer_phone, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_deliveries_driver ON public.deliveries(driver_id, status);

-- Storage Bucket para imagens do cardápio
INSERT INTO storage.buckets (id, name, public)
VALUES ('menu-images', 'menu-images', TRUE)
ON CONFLICT (id) DO NOTHING;

-- Políticas de RLS básicas (ajuste conforme necessidade de autenticação)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delivery_fees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deliveries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whatsapp_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bot_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.thank_you_logs ENABLE ROW LEVEL SECURITY;

-- Leitura pública do cardápio e taxas (útil para vitrine/webhook)
CREATE POLICY "Public read menu_items" ON public.menu_items FOR SELECT USING (TRUE);
CREATE POLICY "Public read delivery_fees" ON public.delivery_fees FOR SELECT USING (TRUE);

-- Acesso autenticado para operação interna (API server-side usa SERVICE_ROLE_KEY)
CREATE POLICY "Authenticated full access orders" ON public.orders FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated full access order_items" ON public.order_items FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated full access payments" ON public.payments FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated full access deliveries" ON public.deliveries FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated full access whatsapp_messages" ON public.whatsapp_messages FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated full access bot_settings" ON public.bot_settings FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated full access thank_you_logs" ON public.thank_you_logs FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Authenticated full access profiles" ON public.profiles FOR ALL USING (auth.role() = 'authenticated');

-- Seed inicial de configuração
INSERT INTO public.bot_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;
