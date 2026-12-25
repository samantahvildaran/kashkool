/* eslint-disable @typescript-eslint/no-explicit-any */
import { ExportIcon } from "../ui/icons";
import useExport from "../../hooks/useExport";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
// import { NumericFormat } from "react-number-format";
import DatePicker from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import moment from "jalali-moment";
import PrintBtn from "../ui/PrintBtn";

interface MeltedOrdersFiltersProps {
  filters: {
    customer_name: string;
    invoice_number: string;
    status_id: string;
    payment_type_id: string;
    total_price_from: string;
    total_price_to: string;
    created_at_from: string;
    created_at_to: string;
  };
  onFilterChange: (name: string, value: string) => void;
  applyFilters: () => void;
}

const MeltedOrdersFilters = ({
  filters,
  onFilterChange,
  applyFilters,
}: MeltedOrdersFiltersProps) => {
  const { handleExport } = useExport();
  // const [paymentTypes, setPaymentTypes] = useState<any[]>([]);
  // const [paymentStatus, setPaymentStatus] = useState<any[]>([]);

  const p2e = (es: string): string =>
    es.replace(/[۰-۹]/g, (d) =>
      String.fromCharCode("۰۱۲۳۴۵۶۷۸۹".indexOf(d) + 48)
    );
  const handleExportClick = () => {
    const exportFilters = {
      ...filters,
      created_at_from: filters.created_at_from
        ? moment(p2e(filters.created_at_from), "jYYYY/jMM/jDD").format(
            "YYYY-MM-DD"
          )
        : "",
      created_at_to: filters.created_at_to
        ? moment(p2e(filters.created_at_to), "jYYYY/jMM/jDD").format(
            "YYYY-MM-DD"
          )
        : "",
    };

    handleExport(
      `${API_ENDPOINTS.ORDERS}/melted`,
      exportFilters,
      "melted-orders.xlsx"
    );
  };

  // const fetchPaymentTypes = async () => {
  //   try {
  //     const response = await axiosInstance.get(
  //       `${API_ENDPOINTS.TYPES}?category=payment_type`
  //     );
  //     setPaymentTypes(response.data.data);
  //   } catch (err) {
  //     console.error("Error fetching discount types:", err);
  //   }
  // };
  // const fetchPaymentStatus = async () => {
  //   try {
  //     const response = await axiosInstance.get(
  //       `${API_ENDPOINTS.TYPES}?category=order_status`
  //     );
  //     setPaymentStatus(response.data.data);
  //   } catch (err) {
  //     console.error("Error fetching discount types:", err);
  //   }
  // };

  // useEffect(() => {
  //   fetchPaymentTypes();
  //   fetchPaymentStatus();
  // }, []);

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
      {/*   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
     <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            نام مشتری
          </label>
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
            کد سفارش
          </label>
          <input
            name="invoice_number"
            placeholder="جستجو بر اساس کد سفارش"
            value={filters.invoice_number}
            onChange={(e) => onFilterChange("invoice_number", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            وضعیت پرداخت
          </label>
          <select
            name="status_id"
            value={filters.status_id}
            onChange={(e) => onFilterChange("status_id", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">همه</option>
            {paymentStatus &&
              paymentStatus?.map((item) => {
                return <option value={item?.id}>{item?.name}</option>;
              })}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            روش پرداخت
          </label>
          <select
            name="payment_type_id"
            value={filters.payment_type_id}
            onChange={(e) => onFilterChange("payment_type_id", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">همه</option>
            {paymentTypes &&
              paymentTypes?.map((item) => {
                return <option value={item?.id}>{item?.name}</option>;
              })}
          </select>
        </div>
      </div> */}

      <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-1 gap-4 mt-4">
        {/* <div className="">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            حداقل مبلغ
          </label>
          <NumericFormat
            name="total_price_from"
            placeholder="حداقل"
            value={filters.total_price_from}
            onChange={(e) => onFilterChange("total_price_from", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            thousandSeparator="/"
            type="text"
          />
        </div>
        <div className="">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            حداکثر مبلغ
          </label>
          <NumericFormat
            name="total_price_to"
            placeholder="حداکثر"
            value={filters.total_price_to}
            onChange={(e) => onFilterChange("total_price_to", e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            thousandSeparator="/"
            type="text"
          />
        </div> */}

        <div className="flex gap-5 w-full">
          <div className="">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              از تاریخ
            </label>
            <DatePicker
              calendar={persian}
              locale={persian_fa}
              value={filters.created_at_from}
              onChange={(value) => {
                const formattedDate = value?.format("YYYY/MM/DD") || "";
                onFilterChange("created_at_from", formattedDate);
              }}
              calendarPosition="bottom-center"
              placeholder="YY/MM/DD"
              inputClass={`w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500`}
            />
          </div>
          <div className="">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              تا تاریخ
            </label>
            <DatePicker
              calendar={persian}
              locale={persian_fa}
              value={filters.created_at_to}
              onChange={(value) => {
                const formattedDate = value?.format("YYYY/MM/DD") || "";
                onFilterChange("created_at_to", formattedDate);
              }}
              calendarPosition="bottom-center"
              placeholder="YY/MM/DD"
              inputClass={`w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500`}
            />
          </div>
          <div className="">
            <label htmlFor=""></label>

            <button
              onClick={applyFilters}
              className="bg-[#a27a25] text-white rounded-lg w-20 mt-6 gold-btn"
            >
              اعمال
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default MeltedOrdersFilters;
