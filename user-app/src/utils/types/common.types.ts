import type {SetStateAction} from "react";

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

export interface Category {
    id: number;
    name: string;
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

export interface Product {
    last_page: number;
    data: SetStateAction<{ id: number; name: string }[]>;
    id: number;
    uniqueId: string;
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
    description?: string | null;
    category: Category;
    attributes: any[];
    pictures: any[];
    calculated_price: string;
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
    stock?: {
        product_id: number;
        total_inputs: string;
        total_outputs: string;
        current_stock: number;
    };
}

export interface Profile {
    id: number;
    address: string | null;
    full_name: string | null;
    username: string | null;
    mobile: string | null;
    activated_at: string | null;
    created_at: string | null;
    updated_at: string | null;
    deleted_at: string | null;
}

export interface AboutData {
    terms_and_conditions: string | null;
    address: string | null;
    app_link_one: string | null;
    app_link_two: string | null;
    post_code: string | null;
    phone_number: string | null;
    mobile_number: string | null;
    enemad_script: string | null;
    email: string | null;
    latitude: string | null;
    longitude: string | null;
    app_link_three: string | null;
    logo_link: string;
    factor_logo_link: string | null;
    panel_name: string | null;
    meta_content: string | null;
    quantity_step: number;
}

export interface ProvincesData {
    id: string;
    name: string;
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
    stock: Stock;
    user: User;
    product: Product;
    type: InventoryType;
    category: Category;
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
    last_page: number;
    data: any;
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
    discounted_price: string | null;
    tax: string | null;
    pay_date: string | null;
    descriptions: string;
    original_order_id: number | null;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
    base_price: number | string;
    summary: OrderSummary;
    user: User;
    customer: Profile;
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
}

export interface Extra {
    summary: {
        category_type_bar: number;
        category_type_coin: number;
        category_type_melted: number;
        total_quantity: number;
        silver: {
            total_sale_price: number;
            total_weight: number;
        }
        gold: {
            total_sale_price: number;
            total_weight: number;
        }
    };
}

export interface ProfileResponseType {
    data: Profile;
    extra_field: Extra;
}

export interface CartItem {
    id: string;
    name: string;
    price: string;
    weight: number;
    picture: string;
    quantity: number;
    stock: number;
    category: Pick<Product, "category">;
}

export interface Slider {
    id: string;
    name: string;
    slug: string;
    image: string;
    image_url: string;
    link: string;
    created_at: string;
    updated_at: string;
}

export interface Province {
    id: number;
    name: string;
}

export interface City {
    id: number;
    name: string;
    province_id: number;
}

export interface DeliveryMethod {
    id: number;
    name: string;
    description?: string;
    type: {
        id: number;
        name: string;
        slug: string;
    };
}

export interface SpotPrice {
    id: number;
    price: string;
}
