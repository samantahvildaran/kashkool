/* eslint-disable @typescript-eslint/no-explicit-any */
// @ts-nocheck
import React, { useState, useEffect } from "react";
import Layout from "../../components/shared/Layout";
import Pagination from "../../components/shared/Pagination";
import FinancialModal from "./FinancialModal";
import useApi from "../../hooks/useApi";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import { Loader2, Eye } from "lucide-react";
import { formatMobileNumber } from "../../utils/numberUtils";
import { useSearchParams } from "react-router";
import useDebounce from "../../hooks/useDebounce";

interface Customer {
  id: number;
  full_name: string;
  mobile: string;
  address: string | null;
  activated_at: string | null;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
  province_city_id: number | null;
  is_representative: boolean;
}

interface PaymentType {
  id: number;
  name: string;
}

interface Bank {
  id: number;
  name: string;
}

interface Payment {
  amount: number;
  payment_type: PaymentType;
  bank: Bank;
  paid_at: string;
  transaction_number: string | null;
}

interface CustomerFinancialData {
  customer_name: string | null;
  customer_mobile: string;
  buy_total: number;
  paid_total: number;
  payments: Payment[];
  balance: number;
  status: string;
}

interface PaginatedCustomers {
  current_page: number;
  data: Customer[];
  first_page_url: string;
  from: number;
  last_page: number;
  last_page_url: string;
  links: any[];
  next_page_url: string | null;
  path: string;
  per_page: number;
  prev_page_url: string | null;
  to: number;
  total: number;
}

const FinancialReporting: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialPage = parseInt(searchParams.get("page") || "1");
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | null>(
    null
  );
  const [customerFinancialData, setCustomerFinancialData] =
    useState<CustomerFinancialData | null>(null);
  const [isLoadingFinancial, setIsLoadingFinancial] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { paginatedData, isLoading, callApi } = useApi<Customer>();
  const { callApi: callFinancialApi } = useApi<any>();
  const [initialLoad, setInitialLoad] = useState(true);

  const [filters, setFilters] = useState({
    full_name: "",
    mobile: "",
    address: "",
    is_activated: "",
  });

  const debouncedFullName = useDebounce(filters.full_name, 1000);
  const debouncedMobile = useDebounce(filters.mobile, 1000);

  const fetchCustomers = async (page: number = 1) => {
    let url = `${API_ENDPOINTS.ORDERS}/reporting?`;

    if (debouncedFullName) url += `&customer_name=${debouncedFullName}`;
    if (debouncedMobile) url += `&customer_mobile=${debouncedMobile}`;

    await callApi("get", url, undefined, true);
    setSearchParams({ page: page.toString() });
  };

  const fetchCustomerFinancials = async (customerId: number) => {
    setIsLoadingFinancial(true);
    setCustomerFinancialData(null);
    setSelectedCustomerId(customerId);
    setIsModalOpen(true);

    try {
      const response = await callFinancialApi(
        "get",
        `${API_ENDPOINTS.ORDERS}/reporting/show?customer_id=${customerId}`
      );

      if (response.success) {
        setCustomerFinancialData(response.data);
      }
    } finally {
      setIsLoadingFinancial(false);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setCustomerFinancialData(null);
    setSelectedCustomerId(null);
  };

  useEffect(() => {
    if (initialLoad) {
      setCurrentPage(1);
      fetchCustomers(1);
      setInitialLoad(false);
    }
  }, []);

  useEffect(() => {
    if (!initialLoad) {
      fetchCustomers(currentPage);
    }
  }, [currentPage]);

  useEffect(() => {
    if (!initialLoad) {
      setCurrentPage(1);
      fetchCustomers(1);
    }
  }, [debouncedFullName, debouncedMobile]);

  useEffect(() => {
    if (!initialLoad) {
      setCurrentPage(1);
      fetchCustomers(1);
    }
  }, [filters.is_activated]);

  const handlePageChange = async (page: number) => {
    setCurrentPage(page);
  };

  const handleFilterChange = (name: string, value: string) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const customers = (paginatedData as PaginatedCustomers) || [];
  return (
    <Layout>
      <div className="space-y-6" dir="rtl">
        {/* Header */}
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              گزارش مالی مشتریان
            </h1>
            <p className="mt-1 text-gray-600">
              مدیریت و مشاهده اطلاعات مالی مشتریان
            </p>
          </div>
        </div>

        {/* Customers List */}
        <div className="bg-white rounded-lg shadow border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">
              لیست مشتریان
            </h2>
          </div>

          {/* Filters */}
          <div className="p-6 border-b border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  نام مشتری
                </label>
                <input
                  type="text"
                  value={filters.full_name}
                  onChange={(e) =>
                    handleFilterChange("full_name", e.target.value)
                  }
                  placeholder="جستجو بر اساس نام..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  شماره موبایل
                </label>
                <input
                  type="tel"
                  value={filters.mobile}
                  onChange={(e) =>
                    handleFilterChange(
                      "mobile",
                      formatMobileNumber(e.target.value)
                    )
                  }
                  placeholder="09xxxxxxxxx"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                />
              </div>
            </div>
          </div>

          {/* Customers Table */}
          <div className="overflow-x-auto">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-[#DBBD86]" />
                <span className="mr-2 text-gray-600">در حال بارگذاری...</span>
              </div>
            ) : customers.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                مشتری‌ای یافت نشد
              </div>
            ) : (
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      شناسه
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      نام کامل
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      شماره موبایل
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      وضعیت
                    </th>
                    <th className="operations-column px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      عملیات
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {customers.map((customer) => (
                    <tr
                      key={customer.customer_id}
                      className="hover:bg-gray-50 transition-colors duration-200"
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {customer.customer_id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {customer.customer_name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {customer.customer_mobile}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full transition-all duration-200 ${
                            customer.status == "بستانکار"
                              ? "bg-green-100 text-green-800"
                              : customer.status == "تسویه"
                              ? "bg-gray-100 text-gray-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {customer.status}
                        </span>
                      </td>
                      <td className="operations-column px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() =>
                            fetchCustomerFinancials(customer.customer_id)
                          }
                          disabled={
                            isLoadingFinancial &&
                            selectedCustomerId === customer.customer_id
                          }
                          className="bg-[#DBBD86] hover:bg-[#D4B579] text-white px-4 py-2 rounded-md transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 hover:shadow-md transform hover:scale-105"
                        >
                          {isLoadingFinancial &&
                          selectedCustomerId === customer.customer_id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                          جزئیات
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Pagination */}
        {paginatedData && (
          <div className="flex justify-center">
            <Pagination
              currentPage={(paginatedData as PaginatedCustomers).current_page}
              lastPage={(paginatedData as PaginatedCustomers).last_page}
              onPageChange={handlePageChange}
            />
          </div>
        )}

        {/* Financial Modal */}
        <FinancialModal
          isOpen={isModalOpen}
          onClose={closeModal}
          data={customerFinancialData}
          isLoading={isLoadingFinancial}
        />
      </div>
    </Layout>
  );
};

export default FinancialReporting;
