import { SetStateAction } from "react";

/* eslint-disable @typescript-eslint/no-explicit-any */
interface Permission {
  id: number;
  name: string;
  display_name: string;
}

export interface Role {
  id: number;
  name: string;
  display_name: string;
  permissions: Permission[];
}
export interface Route {
  id: number;
  method: string;
  uri: string;
  name: string;
  display_name: string;
  is_menu: number;
  parent_id: number;
  created_at: string;
  updated_at: string;
  lock: 0 | 1
  children: Route[];
}

export interface User {
  id: number;
  full_name: string;
  address: string;
  username: string;
  email?: string;
  mobile: string | null;
  activated_at: string;
  roles: Role[];
}
export interface SpotPrice {
  id: number;
  user_id: number;
  mithqal: number;
  price: number;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  percentage: string | null;
  user: User;
  type?: {
    id: number;
    name: string;
    category: string;
    slug: string;
    created_at: string | null;
    updated_at: string | null;
  };
}

export interface HourlyPrice {
  timestamp: string;
  price: string;
}

export interface SpotPricePaginationData {
  current_page: number;
  data: SpotPrice[];
  first_page_url: string;
  from: number;
  last_page: number;
  last_page_url: string;
  links: {
    url: string | null;
    label: string;
    active: boolean;
  }[];
  next_page_url: string | null;
  path: string;
  per_page: number;
  prev_page_url: string | null;
  to: number;
  total: number;
}

export interface SpotPriceApiResponse {
  success: boolean;
  message: string;
  data: SpotPricePaginationData;
  status: number;
  extra_field: HourlyPrice[];
}
export interface CoinItem {
  id: number;
  name: string;
  price: string;
  product_id: number;
  buy_price: string;
  sell_price: string;
  buy_profit: string;
  sell_profit: string;
  final_price: string;
  product: Product;
  bid_ask_spread: {
    price: string;
    id: number;
  };
}
export interface CoinApiResponse {
  success: boolean;
  message: string;
  data: CoinItem[];
  status: number;
}
export interface Customer {
  id: number;
  full_name: string;
  mobile: string | null;
  email: string | null;
  address: string;
  activated_at: string;
  created_at: string;
  updated_at: string;
  deleted_at: null | string;
  is_representative?: boolean;
}

export interface IMenuItem {
  title: string;
  icon?: React.ReactNode;
  path?: string;
  children?: IMenuItem[];
}
export interface SidebarProps {
  menuItems: IMenuItem[];
  isCollapsed: boolean;
  isPinned: boolean;
  isMobileOpen: boolean;
  onTogglePin: () => void;
  onToggleMobile: () => void;
}
interface OrderType {
  id: number;
  name: string;
  category: string;
  slug: string;
  created_at: string | null;
  updated_at: string | null;
}
export interface OrderStatus {
  id: number;
  name: string;
  slug: string;
}

export interface OrderItem {
  name: string;
  qty: number;
  price: number;
  link: string | null;
  id: number;
  order_id: number;
  making_charge_range_id: number;
  making_charge_range: {
    id: number;
    from: string;
    to: string;
    price: string;
    category_id: string;
    created_at: string | null;
    updated_at: string | null;
    deleted_at: string | null;
  };
  product_id: number;
  making_charge: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  product: Product;
  inventory: Inventory;
}
interface OrderSummary {
  total_weight: number;
  total_quantity: number;
  total_sale_price: string;
}
export interface Order {
  id: number;
  invoice_number: string | null;
  invoice_serial_number: string | null;
  user_id: number | null;
  customer_id: number;
  type_id: number;
  status_id: number | null;
  spot_price_id: number | null;
  discount_id: number | null;
  total_price: string;
  remaining_amount: number;
  discounted_price: string | null;
  tax: string | null;
  descriptions: string;
  original_order_id: number | null;
  created_at: string;
  pay_date: string | null;
  updated_at: string;
  deleted_at: string | null;
  base_price: number | string;
  summary: OrderSummary;
  user: User;
  customer: Customer;
  status: OrderStatus | null;
  type: OrderType;
  discount: null | {
    id: number;
  };
  spot_price: null | {
    id: number;
    price: string;
  };
  order_items: OrderItem[];
  payment_type: {
    id: number;
    name: string;
    category: string;
    slug: string;
    created_at: string | null;
    updated_at: string | null;
  };
  payment_history: PaymentHistoryItem[];
}

interface PaymentHistoryItem {
  amount: number;
  payment_type: {
    id: number;
    name: string;
  };
  bank: {
    id: number;
    name: string;
  } | null;
  paid_at: string;
}

export interface Product {
  data: SetStateAction<{ id: number; name: string }[]>;
  id: number;
  uniqueId: string;
  name: string;
  category_id: number;
  descriptions: string | null;
  weight: string;
  price: number;
  fineness: number;
  is_special: boolean;
  activated_at: string | null;
  created_at: string | null;
  updated_at: string | null;
  deleted_at: string | null;
  is_active: string | null;
  description?: string | null;
  category: Category;
  attributes: any[];
  pictures: any[];
  calculated_price?: number | null;
  inventories: {
    id: number;
    user_id: number;
    product_id: number;
    type_id: number;
    order_id: number | null;
    quantity: number;
    descriptions: string | null;
    pay_date: string | null;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
    stock: {
      product_id: number;
      total_inputs: string;
      total_outputs: string;
      current_stock: number;
    };
  }[];
  stock: {
    product_id: number;
    total_inputs: string;
    total_outputs: string;
    current_stock: number;
  };
}

export interface Product2 {
  data: SetStateAction<{ id: number; name: string }[]>;
  id: number;
  name: string;
  category_id: number;
  descriptions: string | null;
  weight: string;
  price: string;
  fineness: number;
  is_special: boolean;
  activated_at: string | null;
  created_at: string | null;
  updated_at: string | null;
  deleted_at: string | null;
  is_active: string | null;
  category: {
    id: number;
    name: string;
    type_id: number;
    created_at: string | null;
    updated_at: string | null;
    activated_at: string;
    deleted_at: string | null;
  };
  attributes: any[];
  pictures: any[];
  stock: {
    product_id: number;
    total_inputs: string;
    total_outputs: string;
    current_stock: number;
  };
}
export interface Category {
  id: number;
  name: string;
  formula: Formula;
  formula_id: string;
  type_id: number;
  link: string | null;
  created_at: string | null;
  updated_at: string | null;
  activated_at: string;
  deleted_at: string | null;
  type: {
    id: number;
    name: string;
    category: string;
    slug: string;
    created_at: string | null;
    updated_at: string | null;
  };
}
export interface Formula {
  id: number;
  name: string;
  slug: string;
}
export interface Discount {
  id: number;
  name: string;
  code: string;
  discount_value: number;
  minimum_price: number;
  usage_limit: number | null;
  starts_at: string;
  expires_at: string;
  scope: string;
  activated_at: string | null;
  usage_count: number;
  discount_type?: {
    id: number;
    name: string;
    category: string;
    slug: string;
    created_at: string | null;
    updated_at: string | null;
  };
}
export interface Message {
  id: number;
  phone: string;
  sender: string;
  date: string;
  content: string;
}

export interface InventoryResponse {
  current_page: number;
  data: { data: Inventory[] };
}

export interface Inventory {
  id: number;
  user_id: number;
  product_id: number;
  type_id: number;
  order_id: number | null;
  quantity: number;
  descriptions: string | null;
  pay_date: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  invoice_number?: string | null;
  name?: string | null;
  stock: Stock;
  user: User;
  product: Product;
  type: InventoryType;
  category: Category;
}

export interface Stock {
  product_id: number;
  total_inputs: string | number;
  total_outputs: string | number;
  current_stock: number;
}
export interface InventoryType {
  id: number;
  name: string;
  category: string;
  slug: string;
  created_at: string | null;
  updated_at: string | null;
}

export interface DiscountType {
  id: number;
  category: string;
  name: number;
  slug: string | null;
  created_at: string | null;
  updated_at: string | null;
}
export interface FetchInventoryStock {
  id: number;
  qty: number;
  link?: string;
  name: string;
}
export interface DashboardData {
  fetchSpotPricesDaily: HourlyPrice[];
  fetchOrderDailySales: OrderItem[];
  fetchOrderDailyBuys: OrderItem[];
  products: Product2[];
  fetchInventoryStock: FetchInventoryStock[];
}
export interface OrderItem2 {
  id: number;
  order_id: number;
  making_charge_range_id: number;
  product_id: number;
  price: string;
  making_charge: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  product: Product;
}
export interface CartItem extends Product {
  quantity: number;
  has_making_charge_range?: "true" | "false";
  making_charge_range?: number;
}
export interface OrderTypes {
  id: number;
  quantity: number;
  name: string;
  category: string;
  slug: string;
  created_at: string | null;
  updated_at: string | null;
}
export interface Wage {
  id: number;
  from: string;
  to: string;
  price: string;
  category_id: number;
  category: Category;
  created_at: string | null;
  updated_at: string | null;
  deleted_at: string | null;
}
export interface OrderSummaryProps {
  cart: CartItem[];
  onRemove: (productId: number) => void;
  resetCart: () => void;
  onUpdateQuantity: (productId: number, quantity: number) => void;
  discountCode: string;
  onDiscountCodeChange: (code: string) => void;
  onApplyDiscount: () => void;
  discountApplied: boolean;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  mode: string;
  orderTypes: OrderTypes[];
}

export interface CalculateResponse {
  total_price: number;
  subtotal: number;
  tax: number;
  discount: {
    final_price?: number;
    discount_amount?: number;
    discount?: null | number | string;
  };
  spot_price?: {
    id: number;
    user_id: number;
    type_id: number;
    price: string;
    created_at: string;
    updated_at: string;
    deleted_at: null;
    percentage: string;
  };
  calculated_items?: Array<{
    product_id: number;
    price: number;
    quantity: number;
    making_charge?: number;
    making_charge_range_id?: number | null;
  }>;
}

export interface Bank {
  id?: number;
  name: string;
  account_number: string;
  card_number: string;
}
export interface GeneralSettings {
  panel_name?: string;
  address: string;
  logo?: string;
  logo_link?: string;
  app_link_one: string;
  app_link_two: string;
  app_link_three: string;
  email: string;
  phone_number: string;
  mobile_number: string;
  post_code: string;
  latitude: string;
  longitude: string;
  meta_content: string;
  enemad_script: string;
  terms_and_conditions: string | null;
  close_melted_purchase: boolean;
  banks?: Bank[];
  quantity_step:number;
  close_sell_for_all_products: 1 | 0
  maximum_price: string
}

export interface Alert {
  id: number;
  name: string;
  stock: number;
}
