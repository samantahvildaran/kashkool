import { ExportIcon } from "../ui/icons";
import useExport from "../../hooks/useExport";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import PrintBtn from "../ui/PrintBtn";

interface OrdersFiltersProps {
  filters: {
    customer_name: string;
    invoice_number: string;
    customer_mobile: string;
  };
  onFilterChange: (name: string, value: string) => void;
  type?: string;
  isRepresentative?: boolean;
}

const OrdersFilters = ({
  filters,
  onFilterChange,
  type,
  isRepresentative,
}: OrdersFiltersProps) => {
  const { handleExport } = useExport();

  const handleExportClick = () => {
    if (type == "week") {
      handleExport(API_ENDPOINTS.ORDERS_WEEK, filters, "this-week-orders.xlsx");
    } else if (type == "today") {
      handleExport(API_ENDPOINTS.ORDERS_TODAY, filters, "today-orders.xlsx");
    } else if (type == "pre-invoice") {
      handleExport(API_ENDPOINTS.PRE_INVOICE_ORDERS, filters, "pre-invoice-orders.xlsx");
    } else if (type == "emami-coin") {
      handleExport(
        API_ENDPOINTS.EMAMI_COIN_ORDERS,
        filters,
        "emami-coin-order.xlsx"
      );
    } else if (type == "customer-REPRESENTATIVE") {
      handleExport(
        `${API_ENDPOINTS.ORDERS_REPRESENTATIVE}?created_at_today=true`,
        filters,
        "representative-orders.xlsx"
      );
    } else {
      handleExport(
        API_ENDPOINTS.ORDERS_CUSTOMER,
        filters,
        "customer-orders.xlsx"
      );
    }
  };

  return (
    <>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">جستجو و فیلتر</h2>
        <div className="flex gap-3">
          <button
            onClick={handleExportClick}
            className="flex items-center gap-2 px-4 py-2 bg-[#1CB3AB] hover:bg-[#1CB3ABc1] duration-300 text-white rounded-md transition-colors"
          >
            خروجی لیست
            <ExportIcon />
          </button>
          <PrintBtn />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          {isRepresentative ? (
            <label className="block text-sm font-medium text-gray-700 mb-1">
              نام نماینده
            </label>
          ) : (
            <label className="block text-sm font-medium text-gray-700 mb-1">
              نام مشتری
            </label>
          )}

          <input
            name="customer_name"
            placeholder="جستجو بر اساس نام"
            value={filters.customer_name}
            onChange={(e) => onFilterChange("customer_name", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            شماره همراه
          </label>
          <input
            name="customer_mobile"
            placeholder="جستجو بر اساس شماره همراه"
            inputMode="numeric"
            value={filters.customer_mobile}
            type="number"
            onChange={(e) => onFilterChange("customer_mobile", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        {type !== "customer-REPRESENTATIVE" && type !== "week" && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              کد سفارش
            </label>
            <input
              name="invoice_number"
              placeholder="جستجو بر اساس کد سفارش"
              type="number"
              inputMode="numeric"
              value={filters.invoice_number}
              onChange={(e) => onFilterChange("invoice_number", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        )}
      </div>
    </>
  );
};

export default OrdersFilters;
