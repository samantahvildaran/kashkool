// Success response
export interface CoinListDTOSuccess {
    status: "success";
    data: ProductPriceEntry[];
}

// Validation error (422)
interface CoinListDTOValidationError {
    status: "error";
    message: string;
    result: {
        errors: {
            [key: string]: string[];
        };
    };
}

// Server error (500)
interface CoinListDTOServerError {
    status: "error";
    message: string;
    result: {
        error_message: string;
    };
}

// Union type for full response handling
export type AdminProductPriceDTO =
    | CoinListDTOSuccess
    | CoinListDTOValidationError
    | CoinListDTOServerError;

// Product price entry structure
interface ProductPriceEntry {
    id: number;
    product_id: number;
    buy_price: number;
    sell_price: number;
    buy_profit: number;
    sell_profit: number;
    final_price: number;
    created_at: string; // ISO date string
    updated_at: string;
    product: Product;
}

interface Product {
    id: number;
    type: ProductType;
}

interface ProductType {
    id: number;
    name: string;
}
