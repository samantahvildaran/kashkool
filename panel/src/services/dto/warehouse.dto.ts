export interface WarehouseStockItem {
  id: number;
  product_id: number;
  quantity: number;
  created_at: string;
  updated_at: string;
  product: {
    id: number;
    name: string;
    pictures?: Array<{
      image: string;
      descriptions?: string;
    }>;
  };
}

export interface WarehouseTransfer {
  id: number;
  product_id: number;
  quantity: number;
  direction: 'warehouse_to_inventory' | 'inventory_to_warehouse';
  transfer_date: string;
  user_id: number;
  product: {
    id: number;
    name: string;
    pictures?: Array<{
      image: string;
      descriptions?: string;
    }>;
  };
  user?: {
    id: number;
    name: string;
  };
}

export interface WarehouseCurrentStock {
  product_id: number;
  product_name: string;
  quantity: number;
  product?: {
    id: number;
    name: string;
    pictures?: Array<{
      image: string;
      descriptions?: string;
    }>;
  };
}

export interface WarehouseTransferSummary {
  product_id: number;
  total_to_inventory: string;
  total_to_warehouse: string;
  total_transfers: number;
}

export interface IncreaseStockRequest {
  product_id: number;
  quantity: number;
  description?: string;
}

export interface TransferToInventoryRequest {
  product_id: number;
  quantity: number;
}

export interface Product {
  id: number;
  name: string;
  category_id: number;
  descriptions?: string;
  weight?: number;
  price?: number;
  fineness?: number;
  is_special?: boolean;
  activated_at?: string;
  created_at: string;
  updated_at: string;
  pictures?: Array<{
    image: string;
    descriptions?: string;
  }>;
  category?: {
    id: number;
    name: string;
  };
}