export interface ProductPicture {
    id: number;
    descriptions: string | null;
    created_at: string;
    updated_at: string;
    link: string;
    pivot: {
        product_id: number;
        picture_id: number;
    };
}

export interface ProductStock {
    product_id: number;
    total_inputs: number;
    total_outputs: number;
    current_stock: number;
}

export interface ProductCategoryType {
    id: number;
    name: string;
    category: string;
    slug: string;
    created_at: string | null;
    updated_at: string | null;
}

export interface ProductFormula {
    id: number;
    name: string;
    category: string;
    slug: string;
    created_at: string | null;
    updated_at: string | null;
}

export interface ProductCategory {
    id: number;
    name: string;
    type_id: number;
    created_at: string | null;
    updated_at: string | null;
    activated_at: string;
    deleted_at: string | null;
    formula_id: number;
    link: string;
    type: ProductCategoryType;
    formula: ProductFormula;
}

export interface Product {
    id: number;
    name: string;
    category_id: number;
    descriptions: string | null;
    weight: number;
    price: string;
    fineness: number;
    is_special: boolean;
    activated_at: string;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
    last_warned_at: string;
    slug: string | null;
    type_id: number | null;
    buy_price: number;
    sell_price: number;
    stock: ProductStock;
    pictures: ProductPicture[];
    calculated_price: string | null;
    category: ProductCategory;
    type: string | null;
}

export interface ProductsDTO {
    success: boolean;
    data: Product[];
    status: number;
    message: string;
}
