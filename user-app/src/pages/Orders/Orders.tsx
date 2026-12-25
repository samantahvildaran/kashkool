import MainLayout from "../../components/MainLayout";
import { OrdersHeadIcon } from "../../components/icons";
import OrderItem from "../../components/profile/OrderItem";
import { useEffect, useRef, useCallback, useState } from "react";
import type { Order } from "../../utils/types/common.types";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import useApi from "../../hooks/useApi";
import Loader from "../../components/Loader";
import { useForm } from "react-hook-form";

type Filters = {
  product_name: string;
  invoice_number: string;
};

function OrdersPage() {
  const { callApi, isLoading } = useApi<Order>();
  const [orders, setOrders] = useState<Order[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const observer = useRef<IntersectionObserver | null>(null);

  const { register, watch } = useForm<Filters>({
    defaultValues: {
      product_name: "",
      invoice_number: "",
    },
  });

  const watchedProductName = watch("product_name");
  const watchedInvoiceNumber = watch("invoice_number");

  const [debouncedFilters, setDebouncedFilters] = useState<Filters>({
    product_name: "",
    invoice_number: "",
  });

  // debounce effect
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedFilters({
        product_name: watchedProductName,
        invoice_number: watchedInvoiceNumber,
      });
      setPage(1);
      setHasMore(true);
    }, 500);

    return () => clearTimeout(handler);
  }, [watchedProductName, watchedInvoiceNumber]);

  const fetchOrders = async (
    pageNumber: number = 1,
    currentFilters?: Filters
  ) => {
    if (!hasMore && pageNumber > 1) return;

    try {
      const params = new URLSearchParams({
        paginate: "15",
        sort: "desc",
        sortBy: "created_at",
        page: pageNumber.toString(),
        ...(currentFilters?.product_name && {
          product_name: currentFilters.product_name,
        }),
        ...(currentFilters?.invoice_number && {
          invoice_number: currentFilters.invoice_number,
        }),
      });

      const url = `${API_ENDPOINTS.ORDERS}?${params.toString()}`;
      const response = await callApi("get", url, undefined, true);

      if (response?.data?.data) {
        if (pageNumber === 1) {
          setOrders(response.data.data);
        } else {
          setOrders((prevOrders) => [...prevOrders, ...response.data.data]);
        }

        if (
          !response.data.data.length ||
          pageNumber >= response.data.last_page
        ) {
          setHasMore(false);
        } else {
          setHasMore(true);
        }
      } else {
        setHasMore(false);
      }
    } catch (err) {
      console.error("Error fetching orders:", err);
      setHasMore(false);
    }
  };

  useEffect(() => {
    fetchOrders(1, debouncedFilters);
  }, [debouncedFilters]);

  const lastOrderElementRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (isLoading) return;
      if (observer.current) observer.current.disconnect();

      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) {
          const nextPage = page + 1;
          setPage(nextPage);
          fetchOrders(nextPage, debouncedFilters);
        }
      });

      if (node) observer.current.observe(node);
    },
    [isLoading, hasMore, page, debouncedFilters]
  );

  return (
    <MainLayout icon={<OrdersHeadIcon />} title="لیست سفارشات">
      <div className="p-4 space-y-4 container mx-auto">
        {/* Form Filters */}
        <form className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="نام محصول"
            {...register("product_name")}
            className="border border-gray-300 rounded-lg px-3 py-2"
            autoComplete="off"
          />
          <input
            type="text"
            placeholder="شماره فاکتور"
            {...register("invoice_number")}
            className="border border-gray-300 rounded-lg px-3 py-2"
            autoComplete="off"
          />
        </form>

        {/* Orders List */}
        {orders.length === 0 && !isLoading && (
          <div className="text-center text-gray-500">
            داده‌ای برای نمایش وجود ندارد.
          </div>
        )}
        {isLoading && (
          <div className="h-40 flex items-center justify-center">
            <Loader caption="درحال دریافت اطلاعات" />
          </div>
        )}
        {orders.map((item, index) => {
          if (orders.length === index + 1 && hasMore) {
            return (
              <div ref={lastOrderElementRef} key={item?.id || `order-${index}`}>
                <OrderItem order={item} />
              </div>
            );
          }
          return <OrderItem key={item?.id || `order-${index}`} order={item} />;
        })}
      </div>
    </MainLayout>
  );
}

export default OrdersPage;
