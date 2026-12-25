import { useState, useEffect, useRef } from "react";
import { Product } from "../../services/dto/warehouse.dto";
import useApi from "../../hooks/useApi";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import { ChevronDownIcon } from "../ui/icons";
import { useDebounce } from "use-debounce";
import ImageWithLoader from "../shared/ImageWithLoader";

interface ProductSelectorProps {
  selectedProduct: Product | null;
  onProductSelect: (product: Product | null) => void;
}

const ProductSelector = ({
  selectedProduct,
  onProductSelect,
}: ProductSelectorProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const { callApi, isLoading } = useApi<Product>();
  const [debouncedSearch] = useDebounce(searchTerm, 500);
  const listRef = useRef<HTMLDivElement>(null);

  // Fetch products
  const fetchProducts = async (reset = false) => {
    if ((!hasMore && !reset) || isLoading) return;

    let url = `${API_ENDPOINTS.PRODUCTS}?paginate=20&is_activated=true&page=${
      reset ? 1 : page
    }`;
    if (debouncedSearch) {
      url += `&product_name=${debouncedSearch}`;
    }

    try {
      const response = await callApi("get", url);
      // @ts-ignore
      const fetchedData = response?.data?.data || [];

      if (reset) {
        setProducts(fetchedData);
        setPage(2);
      } else {
        setProducts((prev) => [...prev, ...fetchedData]);
        setPage((prev) => prev + 1);
      }

      // اگر تعداد دیتاها کمتر از حد مجاز بود یعنی دیگه دیتا نداریم
      if (fetchedData.length < 20) {
        setHasMore(false);
      } else {
        setHasMore(true);
      }
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  // Watch search term changes
  useEffect(() => {
    setPage(1);
    setHasMore(true);
    if (isOpen) {
      fetchProducts(true);
    }
  }, [debouncedSearch]);

  // Watch scroll to bottom
  useEffect(() => {
    const container = listRef.current;
    if (!container || !isOpen) return;

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      if (
        !isLoading &&
        hasMore &&
        scrollTop + clientHeight >= scrollHeight - 10
      ) {
        fetchProducts();
      }
    };

    container.addEventListener("scroll", handleScroll);

    // Cleanup
    return () => {
      container.removeEventListener("scroll", handleScroll);
    };
  }, [isOpen, isLoading, hasMore, products]);

  const handleSelectProduct = (product: Product) => {
    onProductSelect(product);
    setIsOpen(false);
    setSearchTerm("");
  };

  const handleClearProduct = () => {
    onProductSelect(null);
    setIsOpen(false);
    setSearchTerm("");
  };

  return (
    <div className="relative">
      <div
        onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen && products.length === 0) {
            fetchProducts(true); // بار اول فقط یکبار لود کن
          }
        }}
        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-white cursor-pointer flex items-center justify-between hover:border-[#a27a25] transition-colors duration-200"
      >
        {selectedProduct ? (
          <div className="flex items-center gap-3">
            <ImageWithLoader
              src={
                // @ts-ignore
                selectedProduct?.pictures?.[0]?.link
              }
              alt={selectedProduct?.name ?? "محصول"}
              className="h-8 w-8 rounded object-cover"
            />
            <div className="flex-1">
              <span className="text-gray-900">{selectedProduct.name}</span>
              {selectedProduct.weight && (
                <span className="text-xs text-gray-500 mr-2">
                  ({selectedProduct.weight} گرم)
                </span>
              )}
            </div>
          </div>
        ) : (
          <span className="text-gray-500">محصول مورد نظر را انتخاب کنید</span>
        )}
        <div className="flex items-center gap-1">
          {selectedProduct && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleClearProduct();
              }}
              className="text-red-500 hover:text-red-700 px-1"
            >
              ×
            </button>
          )}
          <ChevronDownIcon
            className={`size-6 text-gray-500 transition-transform ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </div>
      </div>

      {isOpen && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-hidden">
          <div className="p-2 border-b border-gray-200">
            <input
              type="text"
              placeholder="جستجوی محصول..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-1 focus:ring-[#a27a25] focus:border-[#a27a25] transition-colors duration-200"
              onClick={(e) => e.stopPropagation()}
            />
          </div>

          <div ref={listRef} className="max-h-48 overflow-y-auto scroll-smooth">
            {products.map((product) => (
              <div
                key={product.id}
                onClick={() => handleSelectProduct(product)}
                className="flex items-center gap-3 px-3 py-2 hover:bg-gray-50 cursor-pointer transition-colors duration-200"
              >
                <ImageWithLoader
                  src={
                    // @ts-ignore
                    product?.pictures?.[0]?.link
                  }
                  onError={(e) => e.currentTarget.src = "/images/default-image.png"}
                  alt={product.name}
                  className="h-8 w-8 rounded object-cover"
                />
                <div className="flex-1">
                  <div className="text-sm font-medium text-gray-900">
                    {product.name}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    {product.category?.name && (
                      <span>{product.category.name}</span>
                    )}
                    {product.weight && (
                      <>
                        {product.category?.name && <span>•</span>}
                        <span>{product.weight} گرم</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="p-3 text-center text-sm text-gray-500">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-[#a27a25] mx-auto"></div>
                در حال بارگذاری...
              </div>
            )}
            {!isLoading && products.length === 0 && (
              <div className="p-4 text-center text-gray-500">
                <div className="text-sm">محصولی یافت نشد</div>
                {debouncedSearch && (
                  <div className="text-xs text-gray-400 mt-1">
                    برای "{debouncedSearch}"
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductSelector;
