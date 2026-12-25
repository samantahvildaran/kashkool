/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState, useCallback } from "react";
import Layout from "../../components/shared/Layout";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import { CartItem, Category, Product } from "../../utils/types/common.types";
import axiosInstance from "../../services/api/axiosConfig";
import ProductCard from "../../components/store/ProductCard";
import OrderSummary from "../../components/store/OrderSummary";
import useDebounce from "../../hooks/useDebounce";
import InfiniteScroll from "react-infinite-scroll-component";
import { NumericFormat } from "react-number-format";
import Loading from "../../components/ui/elements/Loading";

function SellStore() {
  const [currentPage, setCurrentPage] = useState(1);
  const [products, setProducts] = useState<Product[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [initialLoad, setInitialLoad] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string>("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearchQuery = useDebounce(searchQuery, 500);
  const [orderTypeId, setOrderTypeId] = useState<number | null>(null);

  const [weight, setWeight] = useState("");
  const [fineness, setFineness] = useState("");
  const [price, setPrice] = useState("");
  const debouncedWeight = useDebounce(weight, 500);
  const debouncedKarat = useDebounce(fineness, 500);
  const [meltedProduct, setMeltedProduct] = useState<Product | null>(null);

  const resetCart = () => {
    setCart([]);
  };

  const fetchCategories = async () => {
    const response = await axiosInstance.get<{ data: Category[] }>(
      `${API_ENDPOINTS.CATEGORIES}?is_activated=true`
    );
    setCategories(response?.data?.data);
  };

  const fetchTabs = async () => {
    const response = await axiosInstance.get(
      `${API_ENDPOINTS.TYPES}?slug=order_type_sell`
    );
    setOrderTypeId(response.data.data?.id);
  };

  const fetchProducts = useCallback(
    async (page: number = 1, reset: boolean = false) => {
      try {
        setIsLoading(true);
        let url = `${API_ENDPOINTS.CALCULATE_PRODUCTS}?paginate=15&page=${page}&order_type=sell`;

        if (selectedCategory) url += `&category_id=${selectedCategory}`;
        if (debouncedSearchQuery) url += `&name=${debouncedSearchQuery}`;

        const response = await axiosInstance.get<{
          data: {
            data: Product[];
            current_page: number;
            last_page: number;
          };
        }>(url);

        if (response.data) {
          setProducts((prev) =>
            reset
              ? response.data.data?.data
              : // eslint-disable-next-line no-unsafe-optional-chaining
              [...prev, ...response?.data?.data?.data]
          );
          setHasMore(
            response.data.data?.current_page < response?.data?.data?.last_page
          );
        }
      } catch (err) {
        setHasMore(false);
      } finally {
        setIsLoading(false);
      }
    },
    [selectedCategory, debouncedSearchQuery]
  );

  useEffect(() => {
    fetchCategories();
    fetchTabs();
    if (initialLoad) {
      fetchProducts(1, true);
      setInitialLoad(false);
    }
  }, []);

  useEffect(() => {
    if (!initialLoad) {
      fetchProducts(1, true);
    }
  }, [selectedCategory, debouncedSearchQuery]);

  const loadMoreProducts = useCallback(() => {
    if (!isLoading && hasMore) {
      const nextPage = currentPage + 1;
      setCurrentPage(nextPage);
      fetchProducts(nextPage);
    }
  }, [currentPage, isLoading, hasMore, fetchProducts]);

  const handleCategorySelect = (categoryId: string) => {
    setSelectedCategory(categoryId === selectedCategory ? "" : categoryId);
    setCurrentPage(1);
  };

  const addToCart = (product: Product) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.id === product.id);
      if (existingItem) {
        return prevCart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity < product.stock?.current_stock ? item.quantity + 1 : item.quantity }
            : item
        );
      } else {
        const uniqueId = `${product.id}-${Date.now()}-${Math.random()
          .toString(36)
          .substring(2, 9)}`;
        return [...prevCart, { ...product, quantity: 1, uniqueId }];
      }
    });
  };

  const removeFromCart = (uniqueIdToRemove: string | number) => {
    setCart((prevCart) =>
      prevCart.filter((item) => item.uniqueId !== uniqueIdToRemove)
    );
  };

  const updateQuantity = (
    uniqueIdToUpdate: string | number,
    newQuantity: number,
    additionalProps?: Partial<CartItem>
  ) => {
    if (newQuantity < 1) {
      removeFromCart(uniqueIdToUpdate);
      return;
    }

    setCart((prevCart) =>
      prevCart.map((item) =>
        item.uniqueId === uniqueIdToUpdate
          ? { ...item, quantity: newQuantity <= item.stock.current_stock ? newQuantity : item.quantity, ...additionalProps }
          : item
      )
    );
  };
  const calculateMeltedPrice = useCallback(async () => {
    if (!debouncedWeight || !debouncedKarat) {
      setPrice("");
      return;
    }

    try {
      let url = `${API_ENDPOINTS.CALCULATE_MELTED_PRICE}?order_type=sell`;
      if (debouncedWeight) {
        url += `&weight=${debouncedWeight}`;
      }
      if (debouncedKarat) {
        url += `&fineness=${debouncedKarat}`;
      }
      const response = await axiosInstance.get(url);

      setPrice(response.data.data?.calculated_price.toString());
    } catch (error) {
      setPrice("");
    }
  }, [debouncedWeight, debouncedKarat]);

  useEffect(() => {
    calculateMeltedPrice();
  }, [calculateMeltedPrice]);

  const handleAddToCart = async () => {
    if (!weight || !fineness || !price) return;

    const response = await axiosInstance.post(
      API_ENDPOINTS.CALCULATE_MELTED_PRICE_POST,
      {
        price: parseFloat(price.replace(/,/g, "")),
        fineness: fineness,
        weight: weight,
      }
    );

    setMeltedProduct(response.data.data);

    setWeight("");
    setFineness("");
    setPrice("");
  };

  return (
    <Layout>
      <div className="flex flex-col md:flex-row gap-6">
        <div className="w-full">
          <h1 className="text-xl font-bold mb-4">فروش</h1>

          <div className="bg-white p-4 rounded-lg shadow-md mb-4">
            <div className="flex items-center gap-4 whitespace-nowrap overflow-x-auto custom-scrollbar pb-4 md:max-w-[75vw]">
              <div
                onClick={() => {
                  handleCategorySelect("");
                  setSelectedCategorySlug("");
                }}
                className={`rounded-lg overflow-hidden border cursor-pointer transition-all min-w-36 ${selectedCategory === ""
                  ? "border-yellow-500 border-2 bg-blue-50"
                  : "border-gray-200 hover:border-blue-300"
                  }`}
              >
                <div className="font-medium !text-[#646058] text-center category-card-head flex items-center gap-5 justify-center">
                  همه
                </div>
                <div className="text-gray-500 text-sm text-center mt-4 category-card-contebt">
                  مشاهده محصول
                </div>
              </div>

              {categories.map((category) => (
                <div
                  key={category.id}
                  onClick={() => {
                    handleCategorySelect(category.id.toString());
                    setSelectedCategorySlug(category?.type?.slug);
                  }}
                  className={`rounded-lg overflow-hidden border cursor-pointer transition-all min-w-56 ${selectedCategory === category.id.toString()
                    ? "border-yellow-500 border-2 bg-blue-50"
                    : "border-gray-200 hover:border-blue-300"
                    }`}
                >
                  <div className="font-medium !text-[#646058] text-center category-card-head flex items-center gap-5 justify-center">
                    {category.link && (
                      <img
                        className="max-w-7 max-h-7"
                        src={category.link}
                        alt=""
                      />
                    )}
                    {category.name}
                  </div>
                  <div className="text-gray-500 text-sm text-center mt-4 category-card-contebt">
                    مشاهده محصول
                  </div>
                </div>
              ))}
            </div>

            <div className="w-full grid md:grid-cols-2 grid-cols-1 mt-2">
              <input
                className="border border-gray-300 w-full rounded-lg p-1.5 px-3"
                type="text"
                placeholder="جستجوی محصول..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>
          </div>

          <div className="grid grid-cols-12 gap-4 items-start">
            <div className="grid grid-cols-1 gap-4 col-span-12 lg:col-span-7 xl:col-span-8">
              {selectedCategorySlug !== "category_type_melted" ? (
                <InfiniteScroll
                  dataLength={products.length}
                  next={loadMoreProducts}
                  hasMore={hasMore}
                  loader={
                    <div className="col-span-2 flex justify-center items-center h-32">
                      <Loading />
                    </div>
                  }
                  endMessage={
                    <p className="text-center py-4 text-gray-500 col-span-2">
                      {products.length > 0 ? "" : "محصولی یافت نشد"}
                    </p>
                  }
                  scrollThreshold={0.8}
                >
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                    {products.map(
                      (product) =>
                        product?.category?.type?.slug !==
                        "category_type_melted" && (
                          <ProductCard
                            key={product.id}
                            product={product}
                            onAddToCart={() => addToCart(product)}
                            mode="sell"
                          />
                        )
                    )}
                  </div>
                </InfiniteScroll>
              ) : (
                <>
                  <div className="bg-white p-4 rounded-lg shadow-md">
                    <h2 className="text-lg font-bold mb-4">
                      محاسبه قیمت آبشده
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          وزن (گرم)
                        </label>
                        <input
                          type="number"
                          className="w-full border border-gray-300 rounded-lg p-2"
                          placeholder="وزن به گرم"
                          value={weight}
                          onChange={(e) => setWeight(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          عیار
                        </label>
                        <input
                          type="number"
                          className="w-full border border-gray-300 rounded-lg p-2"
                          placeholder="عیار"
                          value={fineness}
                          onChange={(e) => setFineness(e.target.value)}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          قیمت (ریال)
                        </label>
                        <NumericFormat
                          type="text"
                          className="w-full border border-gray-300 rounded-lg p-2"
                          placeholder="قیمت"
                          value={price}
                          onChange={(e) => setPrice(e.target.value)}
                          thousandSeparator="/"
                        />
                      </div>
                    </div>
                    <button
                      className="mt-4 bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600 transition-colors"
                      onClick={handleAddToCart}
                    >
                      ثبت
                    </button>
                  </div>
                  {meltedProduct && (
                    <ProductCard
                      product={meltedProduct}
                      onAddToCart={() => addToCart(meltedProduct)}
                      mode="sell"
                    />
                  )}
                </>
              )}
            </div>

            <OrderSummary
              cart={cart}
              onRemove={removeFromCart}
              onUpdateQuantity={updateQuantity}
              mode="sell"
              orderTypeId={orderTypeId}
              resetCart={resetCart}
              type="sell"
            />
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default SellStore;
