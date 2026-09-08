export type OrderStatus =
  | "pending_payment"
  | "paid"
  | "generating"
  | "awaiting_review"
  | "approved"
  | "printing"
  | "shipped"
  | "delivered";

export type FulfillmentType = "print_9cm" | "print_12cm" | "digital";

export type FigureStyle = "chibi" | "simpsons" | "minecraft" | "8bit";

export type GenerationStatus = "pending" | "ready" | "failed";

export type PaymentMethod = "qris" | "gopay" | "bank_transfer";

export type PaymentStatus = "pending" | "confirmed" | "failed";

export interface Order {
  id: string;
  order_code: string;
  customer_phone: string;
  customer_email: string | null;
  photo_url: string;
  style: FigureStyle;
  fulfillment_type: FulfillmentType;
  price_idr: number;
  shipping_idr: number;
  status: OrderStatus;
  revisions_used: number;
  max_revisions: number;
  digital_terms_accepted_at: string | null;
  design_approved_at: string | null;
  shipped_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderGeneration {
  id: string;
  order_id: string;
  generation_index: number;
  tripo_job_id: string;
  model_url: string | null;
  status: GenerationStatus;
  created_at: string;
}

export interface Payment {
  id: string;
  order_id: string;
  midtrans_transaction_id: string;
  amount_idr: number;
  method: PaymentMethod;
  status: PaymentStatus;
  webhook_payload: Record<string, unknown>;
  confirmed_at: string | null;
}

export interface Database {
  public: {
    Tables: {
      orders: {
        Row: Order;
        Insert: Omit<Order, "id" | "created_at" | "updated_at"> &
          Partial<Pick<Order, "id" | "created_at" | "updated_at">>;
        Update: Partial<Order>;
      };
      order_generations: {
        Row: OrderGeneration;
        Insert: Omit<OrderGeneration, "id" | "created_at"> &
          Partial<Pick<OrderGeneration, "id" | "created_at">>;
        Update: Partial<OrderGeneration>;
      };
      payments: {
        Row: Payment;
        Insert: Omit<Payment, "id"> & Partial<Pick<Payment, "id">>;
        Update: Partial<Payment>;
      };
    };
  };
}
