import { Link } from "react-router";
import MainLayout from "../../components/MainLayout";
import { ArrorLeft } from "../../components/icons";
import OrderItem from "../../components/profile/OrderItem";
import { useEffect, useRef, useCallback, useState } from "react";
import type { Order } from "../../utils/types/common.types";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import useApi from "../../hooks/useApi";
import Loader from "../../components/Loader";

function SellListPage() {
  const { callApi, isLoading } = useApi<Order>();
  const [orders, setOrders] = useState<Order[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const observer = useRef<IntersectionObserver | null>(null);

  const fetchOrders = async (pageNumber: number = 1) => {
    if (!hasMore && pageNumber > 1) return;

    try {
      const url = `${API_ENDPOINTS.SELL_ORDERS}?paginate=15&sort=desc&sortBy=created_at&page=${pageNumber}`;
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
      console.error("Error fetching profile data:", err);
      setHasMore(false);
    }
  };

  useEffect(() => {
    fetchOrders(1);
  }, []);

  const lastOrderElementRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (observer.current) observer.current.disconnect();

      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) {
          const nextPage = page + 1;
          setPage(nextPage);
          fetchOrders(nextPage);
        }
      });

      if (node) observer.current.observe(node);
    },
    [isLoading, hasMore, page]
  );
  return (
    <MainLayout
      icon={
        <Link className="rotate-180" to={"/profile"}>
          <ArrorLeft color="#1c1c1c" />
        </Link>
      }
      title="لیست فروش ها"
    >
      {isLoading ? (
        <div className="flex items-center justify-center h-40">
          <Loader caption="درحال دریافت اطلاعات" />
        </div>
      ) : (
        <div className="p-4 space-y-2 container mx-auto">
          {orders.length === 0 && !isLoading && (
            <div className="text-center text-gray-500">
              داده‌ای برای نمایش وجود ندارد.
            </div>
          )}
          {orders.map((item, index) => {
            if (orders.length === index + 1 && hasMore) {
              return (
                <div
                  ref={lastOrderElementRef}
                  key={item?.id || `order-${index}`}
                >
                  <OrderItem order={item} />{" "}
                </div>
              );
            }
            return (
              <OrderItem key={item?.id || `order-${index}`} order={item} />
            );
          })}
        </div>
      )}
    </MainLayout>
  );
}

export default SellListPage;
