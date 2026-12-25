//@ts-nocheck
import {useState, useEffect, useRef} from "react";
import {Product} from "../../services/dto/warehouse.dto";
import useApi from "../../hooks/useApi";
import {API_ENDPOINTS} from "../../services/api/apiEndpoints";
import {ChevronDownIcon} from "../ui/icons";
import useDebounce from "../../hooks/useDebounce";
import ImageWithLoader from "../shared/ImageWithLoader";

interface ProductSelectorProps {
    selectedProduct: Product | null;
    onProductSelect: (product: Product | null) => void;
    useProductsAPI?: boolean;
    filterWithPName: boolean;
}

const ProductSelector = ({
                             selectedProduct,
                             onProductSelect,
                             filterWithPName = false,
                             useProductsAPI = false,
                         }: ProductSelectorProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [products, setProducts] = useState<Product[]>([]);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);

    const {callApi, isLoading} = useApi<Product>();
    const debouncedSearch = useDebounce(searchTerm, 500);
    const listRef = useRef<HTMLDivElement>(null);

    const fetchProducts = async (reset = false) => {
        if ((!hasMore && !reset) || isLoading) return;

        let url = "";

        if (useProductsAPI) {
            url = `${API_ENDPOINTS.PRODUCTS}?paginate=20&with=stock,pictures&page=${
                reset ? 1 : page
            }`;
            if (debouncedSearch) {
                url += `&${!filterWithPName ? 'product_name' : "name"}=${debouncedSearch}`;
            }
        } else {
            url = `${API_ENDPOINTS.WAREHOUSE_STOCK}?paginate=20&with=product&page=${
                reset ? 1 : page
            }`;
            if (debouncedSearch) {
                url += `&${!filterWithPName ? 'product_name' : "name"}=${debouncedSearch}`;
            }
        }

        const response = await callApi("get", url);
        const fetchedData = response?.data?.data || [];

        if (reset) {
            setProducts(fetchedData);
            setPage(2);
        } else {
            setProducts((prev) => [...prev, ...fetchedData]);
            setPage((prev) => prev + 1);
        }

        if (fetchedData.length < 20) {
            setHasMore(false);
        } else {
            setHasMore(true);
        }
    };

    useEffect(() => {
        setPage(1);
        setHasMore(true);
        fetchProducts(true);
    }, [debouncedSearch, useProductsAPI]);

    useEffect(() => {
        const container = listRef.current;
        if (!container || !isOpen) return;

        const handleScroll = () => {
            const {scrollTop, scrollHeight, clientHeight} = container;
            if (
                !isLoading &&
                hasMore &&
                scrollTop + clientHeight >= scrollHeight - 10
            ) {
                fetchProducts();
            }
        };

        container.addEventListener("scroll", handleScroll);

        return () => {
            container.removeEventListener("scroll", handleScroll);
        };
    }, [isOpen, isLoading, hasMore, products]);

    const handleSelectProduct = (product: Product) => {
        onProductSelect(product);
        setIsOpen(false);
        setSearchTerm("");
        setProducts([]);
        setPage(1);
        setHasMore(true);
    };

    const getProductImage = (product: Product) => {
        if (useProductsAPI) {
            return product?.pictures?.[0]?.link || product?.product_image?.[0]?.link;
        }
        return product?.product_image?.[0]?.link;
    };

    const getProductName = (product: Product) => {
        if (useProductsAPI) {
            return product?.name || product?.product_name;
        }
        return product?.product_name || product?.name;
    };

    return (
        <div className="relative">
            <div
                onClick={() => {
                    setIsOpen(!isOpen);
                    if (!isOpen && products.length === 0) {
                        fetchProducts(true);
                    }
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-white cursor-pointer flex items-center justify-between"
            >
                {selectedProduct ? (
                    <div className="flex items-center gap-3">
                        <ImageWithLoader
                            src={getProductImage(selectedProduct) || "test.png"}
                            onError={(e) =>
                                (e.currentTarget.src = "/images/default-image.png")
                            }
                            className="h-8 w-8 rounded object-cover"
                        />
                        <span className="text-gray-900">{getProductName(selectedProduct)}</span>
                    </div>
                ) : (
                    <span className="text-gray-500">محصول مورد نظر را انتخاب کنید</span>
                )}
                <ChevronDownIcon
                    className={`size-6 text-gray-500 transition-transform ${
                        isOpen ? "rotate-180" : ""
                    }`}
                />
            </div>

            {isOpen && (
                <div
                    className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-hidden">
                    <div className="p-2 border-b border-gray-200">
                        <input
                            type="text"
                            placeholder="جستجوی محصول..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                            onClick={(e) => e.stopPropagation()}
                        />
                    </div>

                    <div ref={listRef} className="max-h-48 overflow-y-auto scroll-smooth">
                        {products.map((product) => (
                            <div
                                key={product.id}
                                onClick={() => handleSelectProduct(product)}
                                className="flex items-center gap-3 px-3 py-2 hover:bg-gray-50 cursor-pointer"
                            >
                                <ImageWithLoader
                                    src={getProductImage(product)}
                                    onError={(e) =>
                                        (e.currentTarget.src = "/images/default-image.png")
                                    }
                                    alt={getProductName(product)}
                                    className="h-8 w-8 rounded object-cover"
                                />
                                <div className="flex-1">
                                    <div className="text-sm font-medium text-gray-900">
                                        {getProductName(product)}
                                    </div>
                                </div>
                            </div>
                        ))}

                        {isLoading && (
                            <div className="p-3 text-center text-sm text-gray-500">
                                در حال بارگذاری...
                            </div>
                        )}
                        {!isLoading && products.length === 0 && (
                            <div className="p-4 text-center text-gray-500">
                                محصولی یافت نشد
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProductSelector;
