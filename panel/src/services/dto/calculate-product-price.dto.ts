export interface ProductPriceInput {
    product_id?: number;
    buy_price: number;
    sell_price: number;
    buy_profit: number;
    sell_profit: number;
}

export interface CalculateProductPricesRequest {
    prices: ProductPriceInput[];
}

export interface CalculateProductPricesSuccessDTO {
    status: "success";
    result: any[];
}

export interface CalculateProductPricesValidationErrorDTO {
    status: "error";
    message: string;
    result: {
        errors: {
            [field: string]: string[];
        };
    };
}

export interface CalculateProductPricesServerErrorDTO {
    status: "error";
    message: string;
    result: {
        error_message: string;
    };
}

export type CalculateProductPricesDTO =
    | CalculateProductPricesSuccessDTO
    | CalculateProductPricesValidationErrorDTO
    | CalculateProductPricesServerErrorDTO;
