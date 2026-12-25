export interface GoldTransfer {
  id: number;
  transfer_code: string;
  customer_id: number;
  supplier: string;
  total_weight: number;
  total_amount: number
  fineness: number;
  transfer_date: string;
  description?: string;
  is_melted: boolean;
  created_by: number;
  created_at: string;
  updated_at: string;
  customer: {
    id: number;
    full_name: string;
    phone: string;
  };
}

export interface GoldTransferItem {
  id?: number;
  product_id?: number;
  is_melted: boolean;
  gold_weight?: number;
  fineness?: number;
  quantity?: number;
  notes?: string;
  product?: {
    id: number;
    name: string;
    weight: number;
  };
}

export interface CreateGoldTransferPayload {
  customer_id: number;
  supplier: string;
  transfer_date: string;
  description?: string;
  items: GoldTransferItem[];
}

export interface GoldTransferFilters {
  id?: number;
  transfer_code?: string;
  customer_id?: number;
  customer_name?: string;
  customer_mobile?: string;
  supplier?: string;
  gold_weight_from?: number;
  gold_weight_to?: number;
  transfer_date_from?: string;
  transfer_date_to?: string;
  created_by?: number;
  paginate?: number;
  sort_by?: string;
  sort?: 'asc' | 'desc';
}

export interface GoldTransferListResponse {
  success: boolean;
  data: {
    data: GoldTransfer[];
    current_page: number;
    per_page: number;
    total: number;
  };
  message: string;
  status: number;
}