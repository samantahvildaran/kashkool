/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useCallback, useEffect } from "react";
import GoldTransferFilters from "../../components/GoldTransfer/GoldTransferFilters";
import GoldTransferTable from "../../components/GoldTransfer/GoldTransferTable";
import Pagination from "../../components/shared/Pagination";
import useGoldTransfers from "../../hooks/useGoldTransfers";
import DateObject from "react-date-object";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPlus,
  faChartBar,
  faWeight,
  faUsers,
} from "@fortawesome/free-solid-svg-icons";
import { Link } from "react-router"; // به جای react-router از react-router-dom استفاده کنید
import StatCard from "../../components/ui/elements/StatCard";
import StatsContainer from "../../components/ui/elements/StatsContainer";
import Layout from "../../components/shared/Layout";
import { useDebounce } from "use-debounce"; // اضافه کردن این هوک

const GoldTransferList = () => {
  const {
    transfers,
    isLoading,
    error,
    currentPage,
    totalPages,
    totalItems,
    perPage,
    fetchTransfers,
    setFilters,
    setPage,
  } = useGoldTransfers();

  // فیلترهای محلی که بلافاصله با تایپ کردن کاربر به‌روز می‌شوند
  const [localFilters, setLocalFilters] = useState({
    transfer_code: "",
    customer_name: "",
    customer_mobile: "",
    supplier: "",
    gold_weight_from: "",
    gold_weight_to: "",
    transfer_date_from: "",
    transfer_date_to: "",
    transfer_date_from_display: null as DateObject | null,
    transfer_date_to_display: null as DateObject | null,
  });

  const [debouncedFilters] = useDebounce(localFilters, 500);

  useEffect(() => {
    const buildApiFilters = () => {
      const apiFilters: any = {};

      // فقط فیلدهایی که مقدار دارند به آبجکت نهایی اضافه می شوند
      if (debouncedFilters.transfer_code.trim()) {
        apiFilters.transfer_code = debouncedFilters.transfer_code.trim();
      }
      if (debouncedFilters.customer_name.trim()) {
        apiFilters.customer_name = debouncedFilters.customer_name.trim();
      }
      if (debouncedFilters.customer_mobile.trim()) {
        apiFilters.customer_mobile = debouncedFilters.customer_mobile.trim();
      }
      if (debouncedFilters.supplier.trim()) {
        apiFilters.supplier = debouncedFilters.supplier.trim();
      }
      if (debouncedFilters.gold_weight_from.trim()) {
        const weight = parseFloat(debouncedFilters.gold_weight_from);
        if (!isNaN(weight)) apiFilters.gold_weight_from = weight;
      }
      if (debouncedFilters.gold_weight_to.trim()) {
        const weight = parseFloat(debouncedFilters.gold_weight_to);
        if (!isNaN(weight)) apiFilters.gold_weight_to = weight;
      }
      if (
        debouncedFilters.transfer_date_from &&
        debouncedFilters.transfer_date_from.trim()
      ) {
        apiFilters.transfer_date_from =
          debouncedFilters.transfer_date_from.trim();
      }
      if (
        debouncedFilters.transfer_date_to &&
        debouncedFilters.transfer_date_to.trim()
      ) {
        apiFilters.transfer_date_to = debouncedFilters.transfer_date_to.trim();
      }

      return apiFilters;
    };

    const finalFilters = buildApiFilters();
    // ارسال فیلترهای نهایی به هوک useGoldTransfers
    setFilters(finalFilters);
  }, [debouncedFilters, setFilters]);

  const handleFilterChange = useCallback((name: string, value: any) => {
    setLocalFilters((prev) => ({ ...prev, [name]: value }));
  }, []);

  const handleResetFilters = useCallback(() => {
    const resetFilters = {
      transfer_code: "",
      customer_name: "",
      customer_mobile: "",
      supplier: "",
      gold_weight_from: "",
      gold_weight_to: "",
      transfer_date_from: "",
      transfer_date_to: "",
      transfer_date_from_display: null,
      transfer_date_to_display: null,
    };
    setLocalFilters(resetFilters);
    setFilters({});
  }, []);

  const handlePageChange = async (page: number) => {
    setPage(page);
  };
  // Calculate stats
  const totalWeight = transfers.reduce(
    (sum, t) => sum + +(t.total_weight || 0),
    0
  );
  const uniqueCustomers = new Set(transfers.map((t) => t.customer_id)).size;

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
              <FontAwesomeIcon icon={faChartBar} className="text-[#a27a25]" />
              گزارش انتقالات طلا
            </h1>
            <p className="mt-1 text-gray-600">
              مشاهده و مدیریت تمام انتقالات طلای ثبت شده
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              to="/gold-transfers/create"
              className="flex items-center gap-2 px-4 py-2 bg-[#a27a25] hover:bg-yellow-700 text-white rounded-md transition-colors duration-300 gold-btn shadow-md hover:shadow-lg"
            >
              <FontAwesomeIcon icon={faPlus} />
              انتقال جدید
            </Link>
          </div>
        </div>

        {/* Stats */}
        <StatsContainer cols={3}>
          <StatCard
            value={totalItems}
            title="کل انتقالات"
            icon={<FontAwesomeIcon icon={faChartBar} className="text-white" />}
          />
          <StatCard
            value={totalWeight.toFixed(2)}
            title="کل وزن طلا"
            showGramText
            icon={<FontAwesomeIcon icon={faWeight} className="text-white" />}
          />
          <StatCard
            value={uniqueCustomers}
            title="تعداد مشتریان"
            icon={<FontAwesomeIcon icon={faUsers} className="text-white" />}
          />
        </StatsContainer>

        {/* Filters */}
        <div className="bg-white p-4 rounded-lg shadow-md">
          {/* @ts-ignore */}
          <GoldTransferFilters
            filters={localFilters}
            onFilterChange={handleFilterChange}
            onResetFilters={handleResetFilters}
          />
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="text-red-800">{error}</div>
            <button
              onClick={fetchTransfers}
              className="mt-2 text-red-600 hover:text-red-800 text-sm underline"
            >
              تلاش مجدد
            </button>
          </div>
        )}

        {/* Table */}
        <div className="bg-white rounded-lg shadow-md">
          <GoldTransferTable transfers={transfers} isLoading={isLoading} />
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="bg-white p-4 rounded-lg shadow-md">
            <div className="flex justify-between items-center">
              <div className="text-sm text-gray-700">
                نمایش{" "}
                <span className="font-medium">
                  {(currentPage - 1) * perPage + 1}
                </span>{" "}
                تا{" "}
                <span className="font-medium">
                  {Math.min(currentPage * perPage, totalItems)}
                </span>{" "}
                از <span className="font-medium">{totalItems}</span> نتیجه
              </div>
              <Pagination
                currentPage={currentPage}
                lastPage={totalPages}
                onPageChange={handlePageChange}
              />
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default GoldTransferList;
