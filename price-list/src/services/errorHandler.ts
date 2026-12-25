import axios from "axios";
import { toast } from "react-toastify";

export const errorHandler = (error: unknown): void => {
    if (axios.isAxiosError(error)) {
        const errors = error.response?.data?.errors;
        const errorMessage = !Array.isArray(errors)
            ? Object.values(errors).flat().join(", ")
            : error.response?.data?.message || "خطایی رخ داده است";
        toast.error(errorMessage)
    } else {
        toast.error("یک خطای ناشناخته رخ داده است.");
    }
};
