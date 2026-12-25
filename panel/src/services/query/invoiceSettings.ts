import { useQuery } from "@tanstack/react-query"
import { getInvoiceSettings } from "../invoiceSettings"
import { InvoiceSettingsResponse } from "../dto/invoiceSettings.dto"

export const useinvoiceSettingsQuery = () => {
    return useQuery<InvoiceSettingsResponse>({
        queryKey: ['settings-invoice'],
        queryFn: getInvoiceSettings
    })
}