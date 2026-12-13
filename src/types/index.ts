export type UserRole = "dono" | "vendedor" | "entregador";

export interface CardTerminal {
  id: string;
  name: string;
  provider: string;
  usage: "balcao" | "delivery" | "ambos";
  debit_fee: number;
  credit_fee: number;
  active: boolean;
}

export interface UserSession {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  vehicle?: string;
}

export interface DriverProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  vehicle: string;
  password: string;
  active: boolean;
  deliveredToday: number;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  image_url: string;
  available: boolean;
  featured?: boolean;
  sort_order?: number;
}

export type DeliveryFeeType = "fixed" | "neighborhood" | "distance" | "pickup";

export interface DeliveryFee {
  id: string;
  name: string;
  fee_type: DeliveryFeeType;
  region_or_rule: string;
  fee: number;
  estimated_minutes: number;
  active: boolean;
}

export type OrderStatus =
  | "novo"
  | "aguardando_pagamento"
  | "em_preparo"
  | "em_entrega"
  | "entregue"
  | "cancelado";

export type PaymentMode = "maneira_1_gateway" | "maneira_2_manual";

export type PaymentMethod =
  | "pix_dinamico"
  | "link_pagamento"
  | "pix_estatico"
  | "cartao_entrega"
  | "dinheiro";

export type PaymentStatus = "pendente" | "pago" | "expirado" | "cancelado";

export interface OrderItem {
  id: string;
  menu_item_id?: string;
  name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  notes?: string;
}

export interface Order {
  id: string;
  order_number: number;
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  neighborhood: string;
  fulfillment_type: "delivery" | "pickup";
  status: OrderStatus;
  source: "whatsapp_ia" | "manual" | "balcao";
  items: OrderItem[];
  subtotal: number;
  delivery_fee: number;
  total: number;
  payment_mode: PaymentMode;
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  change_for?: number | null;
  notes?: string;
  thank_you_sent: boolean;
  driver_id?: string | null;
  driver_name?: string | null;
  created_at: string;
  updated_at: string;
}

export interface PaymentRecord {
  id: string;
  order_id: string;
  order_number: number;
  customer_name: string;
  customer_phone: string;
  mode: PaymentMode;
  method: PaymentMethod;
  amount: number;
  status: PaymentStatus;
  gateway_provider: string;
  gateway_payment_id?: string;
  pix_copy_paste?: string;
  payment_url?: string;
  change_for?: number | null;
  sent_via_whatsapp: boolean;
  paid_at?: string | null;
  created_at: string;
}

export type DeliveryStatus =
  | "aguardando_atribuicao"
  | "atribuido"
  | "saiu_para_entrega"
  | "entregue";

export interface DeliveryRecord {
  id: string;
  order_id: string;
  order_number: number;
  customer_name: string;
  customer_phone: string;
  customer_address: string;
  neighborhood: string;
  items_summary: string;
  notes?: string;
  amount_to_collect: number;
  payment_status: PaymentStatus;
  payment_method: PaymentMethod;
  change_for?: number | null;
  driver_id?: string | null;
  driver_name?: string | null;
  status: DeliveryStatus;
  assigned_at?: string | null;
  dispatched_at?: string | null;
  delivered_at?: string | null;
  delivery_notes?: string;
}

export interface WhatsAppMessage {
  id: string;
  customer_phone: string;
  customer_name: string;
  direction: "inbound" | "outbound";
  message_type: "text" | "image" | "audio" | "payment" | "thank_you";
  content: string;
  media_url?: string;
  order_id?: string;
  created_at: string;
}

export interface BotSettings {
  store_name: string;
  ai_provider: "gemini" | "openai";
  ai_model: string;
  ai_max_tokens: number;
  whatsapp_provider: "evolution_api" | "z_api" | "meta_cloud" | "webhook_custom";
  whatsapp_api_url: string;
  whatsapp_instance: string;
  whatsapp_connected: boolean;
  preferred_payment_mode: PaymentMode;
  gateway_provider: "mercadopago" | "asaas" | "efipay";
  static_pix_key: string;
  static_pix_receiver: string;
  thank_you_auto_trigger: boolean;
  thank_you_template: string;
}

export interface ThankYouLog {
  id: string;
  order_id?: string;
  order_number: number;
  customer_name: string;
  customer_phone: string;
  message: string;
  trigger_type: "automatico" | "manual";
  rating?: number | null;
  feedback?: string;
  sent_at: string;
}
