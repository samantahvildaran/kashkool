export interface InvoiceSettings {
    id?: number;
    minimum_product_count: number;
    tax: number; // Example: 8.5 (tax percentage)
    terms_and_conditions: string;
    factor_text: string | null;
    factor_address: string
    factor_app_link: string
    factor_name: string;
    factor_mobile_number: string
    factor_logo_link: string;
    created_at?: string; // ISO 8601 date format
    updated_at?: string; // ISO 8601 date format
}

interface ApiResponse<T> {
    data: T;
    status: string;
}

interface ErrorDetail {
    error_message: string;
    line: number;
    file: string;
}

interface ErrorResponse {
    success: false;
    message: string;
    errors: ErrorDetail[];
    status: string;
}

// Example response for success (200 OK)
export type InvoiceSettingsResponse = ApiResponse<InvoiceSettings>;

// Example response for error (500 Internal Server Error)
export type InvoiceSettingsErrorResponse = ErrorResponse;
