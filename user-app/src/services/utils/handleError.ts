import axios from "axios";
import { toast } from "react-toastify";

export const handleError = (error: unknown): void => {
    if (axios.isAxiosError(error)) {
        const isAuthRoute = error.config?.url === "/v1/admin/auth/check";
        const statusCode = error.response?.status;
        const errors = error.response?.data?.errors;
        const errorMessage = !Array.isArray(errors)
            ? Object.values(errors).flat().join(", ")
            : error.response?.data?.message || "خطایی رخ داده است";

        if (!isAuthRoute && statusCode !== 401) {
            toast.error(errorMessage);
        }

        if (statusCode === 401) {
            const publicRoutes = ["/login", "/register"];

            if (!publicRoutes.includes(location.pathname)) {
                setTimeout(() => {
                    location.pathname = "/login";
                }, 1000);
            }

            return;
        }

        if (statusCode === 403) {
            location.pathname = '/access-denied'
            return
        }
    } else {
        toast.error("یک خطای ناشناخته رخ داده است.");
    }
};
