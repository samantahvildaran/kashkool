/* eslint-disable @typescript-eslint/no-explicit-any */
import { Order } from "../../utils/types/common.types";
import { NotFountIcon } from "../ui/icons";
import Loading from "../ui/elements/Loading";

interface MeltedBalancedOrdersTableProps {
  orders: Order[];
  onDeleteOrder: (orderId: number) => void;
  isLoading?: boolean;
  fetchOrders: (page: number) => void;
  currentPage: number;
}

const MeltedBalancedOrdersTable = ({
  orders,
  isLoading,
}: MeltedBalancedOrdersTableProps) => {
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loading />
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto hide-scrollbar mt-4 ">
        <div className="printable-area">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  شماره فاکتور
                </th>

                <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  مظنه خرید
                </th>
                <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  وزن
                </th>
                <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  مبلغ کل
                </th>
                <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  نام مشتری
                </th>
                <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  نحوه پرداخت
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {orders?.length !== 0 ? (
                orders?.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                      {order.invoice_number}
                    </td>

                    <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                      {Math.trunc(Number(order?.spot_price?.price || "0")).toLocaleString().replaceAll(",", "/")} ریال
                    </td>
                    <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                      {order.summary?.total_weight || "-"}
                    </td>
                    <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                      {Math.trunc(parseFloat(order.total_price || "0")).toLocaleString().replaceAll(",", "/")} ریال
                    </td>
                    <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                      {order.customer?.full_name || "-"}
                    </td>
                    <td className="px-2 py-4 whitespace-nowrap text-sm text-gray-500">
                      {order?.payment_type?.name || "-"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="py-10 text-center text-gray-500">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <NotFountIcon />
                      <span className="text-lg font-medium">
                        هیچ سفارشی یافت نشد
                      </span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default MeltedBalancedOrdersTable;
