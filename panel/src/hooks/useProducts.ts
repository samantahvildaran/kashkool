import { useState, useCallback } from "react";
import { API_ENDPOINTS } from "../services/api/apiEndpoints";


export const useProducts = () => {
    const [products, setProducts] = useState([]);
    const [pagination, setPagination] = useState<{
        currentPage: number;
        lastPage: number;
        total: number;
    }>({
        currentPage: 1,
        lastPage: 1,
        total: 0,
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchProducts = useCallback(
        async (page: number = 1, categoryTypes?: string[]) => {
            setIsLoading(true);
            setError(null);

            try {
                // Get auth token from localStorage (if available)

                const url = `${API_ENDPOINTS.PRODUCTS}?paginate=15&page=${page}`;

                // Filter for specific category types if provided
                if (categoryTypes && categoryTypes.length > 0) {
                    // We'll filter client-side since the API structure may vary
                }

                const response = await fetch(url);

                if (!response.ok) {
                    throw new Error("خطا در دریافت اطلاعات محصولات");
                }

                const data =
                    await response.json();

                if (data.success) {
                    // Filter products to only show سکه بانکی and شمش نقره
                    const filteredProducts = data.data.data.filter((product) => {
                        const isSilverBar =
                            product.category?.formula?.slug === "formula_type_silver_bar";
                        const isBankCoin = product.type_id !== null;
                        return isSilverBar || isBankCoin;
                    });

                    setProducts(filteredProducts);
                    setPagination({
                        currentPage: data.data.current_page,
                        lastPage: data.data.last_page,
                        total: data.data.total,
                    });
                } else {
                    throw new Error(data.message || "خطا در دریافت اطلاعات");
                }
            } catch (err) {
                const errorMessage =
                    err instanceof Error ? err.message : "خطای نامشخص";
                setError(errorMessage);
                console.error("Error fetching products:", err);
            } finally {
                setIsLoading(false);
            }
        },
        []
    );

    const updateProductSellManage = useCallback(
        async (
            productId: number,
            sellable: boolean,
            buyable: boolean
        ): Promise<void> => {
            const token = localStorage.getItem("auth_token");

            const response = await fetch(
                `${BASE_URL}/v1/admin/products/sell-manage`,
                {
                    method: "POST",
                    headers: {
                        Accept: "application/json",
                        "Content-Type": "application/json",
                        ...(token && { Authorization: `Bearer ${token}` }),
                    },
                    body: JSON.stringify({
                        product_id: productId,
                        sellable,
                        buyable,
                    }),
                }
            );

            if (!response.ok) {
                throw new Error("خطا در بروزرسانی وضعیت محصول");
            }

            const data = await response.json();

            if (!data.success) {
                throw new Error(data.message || "خطا در بروزرسانی");
            }

            // Update local state
            setProducts((prev) =>
                prev.map((product) =>
                    product.id === productId
                        ? {
                            ...product,
                            sellable: sellable ? 1 : 0,
                            buyable: buyable ? 1 : 0,
                        }
                        : product
                )
            );
        },
        []
    );

    return {
        products,
        pagination,
        isLoading,
        error,
        fetchProducts,
        updateProductSellManage,
    };
};
