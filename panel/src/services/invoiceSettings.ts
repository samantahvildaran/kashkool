import { AxiosResponse } from "axios"
import { API_ENDPOINTS } from "./api/apiEndpoints"
import axiosInstance from "./api/axiosConfig"
import { InvoiceSettingsResponse } from "./dto/invoiceSettings.dto"

export const getInvoiceSettings = async (): Promise<InvoiceSettingsResponse> => {
    const response: AxiosResponse<InvoiceSettingsResponse> = await axiosInstance.get(API_ENDPOINTS.INVOICE_SETTINGS)
    return response.data
}