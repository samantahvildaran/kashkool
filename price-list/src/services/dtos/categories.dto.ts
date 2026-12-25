interface Type {
    id: number;
    name: string;
    category: string;
    slug: string;
    created_at: string | null;
    updated_at: string | null;
}

export interface DataItem {
    id: number;
    name: string;
    type_id: number;
    created_at: string | null;
    updated_at: string | null;
    activated_at: string;
    deleted_at: string | null;
    formula_id: number;
    link: string;
    type: Type;
}

export interface CategoriesDTO {
    success: boolean;
    data: DataItem[];
    status: number;
    message: string;
}
