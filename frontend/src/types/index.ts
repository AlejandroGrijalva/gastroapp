// ─── API Response Types (match Laravel models exactly) ──────────────────────

export interface Restaurant {
  id: string;
  name: string;
  domain?: string;
  phone?: string;
  address?: string;
  logo_url?: string;
  created_at?: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: "admin" | "waiter" | "kitchen";
  restaurant_id: string;
  active?: boolean;
  restaurant?: Restaurant;
}

export interface Category {
  id: string;
  restaurant_id: string;
  name: string;
  sort_order?: number;
  dishes?: Dish[];
}

export interface Ingredient {
  id: string;
  dish_id: string;
  name: string;
  removable: boolean;
}

export interface Dish {
  id: string;
  category_id: string;
  name: string;
  description?: string;
  price: number;
  available: boolean;
  prep_time_min?: number;
  emoji?: string; // stored in description field as prefix
  ingredients?: Ingredient[];
}

export interface RestaurantTable {
  id: string;
  restaurant_id: string;
  number: string;
  capacity?: number;
  status: "free" | "occupied" | "waiting_payment";
  qr_token?: string;
  active_session?: TableSession;
}

export interface TableSession {
  id: string;
  table_id: string;
  status: "open" | "closed";
  closed_at?: string;
  total?: number;
  table?: RestaurantTable;
  diners?: Diner[];
  orders?: Order[];
  payments?: Payment[];
}

export interface Diner {
  id: string;
  table_session_id: string;
  name?: string;
  subtotal?: number;
  orders?: Order[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  dish_id: string;
  quantity: number;
  unit_price: number;
  modifications?: string;
  dish?: Dish;
}

export interface Order {
  id: string;
  table_session_id: string;
  waiter_id: string;
  diner_id?: string;
  status: "pending" | "preparing" | "ready" | "delivered";
  estimated_time_min?: number;
  ready_at?: string;
  created_at?: string;
  items?: OrderItem[];
  waiter?: AuthUser;
  diner?: Diner;
  table_session?: TableSession;
}

export interface Payment {
  id: string;
  table_session_id: string;
  amount: number;
  method: "cash" | "transfer" | "card";
  paid_at?: string;
}

export interface CashReport {
  id: string;
  restaurant_id: string;
  user_id: string;
  date: string;
  cash_total: number;
  transfer_total: number;
  card_total: number;
  grand_total: number;
  user?: AuthUser;
}

// ─── Local/Form types (frontend only) ───────────────────────────────────────

export interface RegisterRestaurantPayload {
  restaurantName: string;
  ownerName: string;
  ownerEmail: string;
  password: string;
  domain: string;
}

export interface LocalOrderItem {
  uniqueId: string;
  dish: Dish;
  removedIngredients: string[];
}
