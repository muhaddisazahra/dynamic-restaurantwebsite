
export type MenuItem = {
  id: number;
  name: string;
  price: number;
  description: string;
  category: string;
  image_url: string | null;
  is_available: boolean;
};

export type OrderItem = {
  id: number | string;
  menu_item_id: number | null;
  item_name: string;
  quantity: number;
  unit_price: number | string;
};

export type Reservation = {
  id: number | string;
  customer_name: string;
  customer_phone: string;
  reservation_date: string;
  reservation_time: string;
  guests: number;
  special_request: string | null;
  status: string;
  created_at: string;
};

export type Order = {
  id: number | string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  delivery_address: string | null;
  order_type: "delivery" | "pickup";
  instructions: string | null;
  subtotal: number | string;
  delivery_fee: number | string;
  total_amount: number | string;
  status: string;
  payment_method: string;
  created_at: string;
  items: OrderItem[];
};
