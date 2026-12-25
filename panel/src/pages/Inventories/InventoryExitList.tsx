/* eslint-disable @typescript-eslint/no-explicit-any */
//@ts-nocheck

import { useEffect, useState } from "react";
import Layout from "../../components/shared/Layout";
import useApi from "../../hooks/useApi";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import Pagination from "../../components/shared/Pagination";
import { useSearchParams } from "react-router";
import { toast } from "react-toastify";
import moment from "jalali-moment";
import InventoryExitFilters from "../../components/inventory/InventoryExitFilters";
import InventoryExitTable from "../../components/inventory/InventoryExitTable";
import axiosInstance from "../../services/api/axiosConfig";

function InventoryExitList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialPage = parseInt(searchParams.get("page") || "1");
  const [currentPage, setCurrentPage] = useState(initialPage);
  const { paginatedData, isLoading, callApi } = useApi<any>();
  const [initialLoad, setInitialLoad] = useState(true);
  const [products, setProducts] = useState<any[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [productSearchTerm, setProductSearchTerm] = useState("");

  const p2e = (es: string): string =>
    es.replace(/[۰-۹]/g, (d) =>
      String.fromCharCode("۰۱۲۳۴۵۶۷۸۹".indexOf(d) + 48)
    );

  const [filters, setFilters] = useState({
    created_at_from: "",
    created_at_to: "",
    product_id: "",
  });

  const [tempFilters, setTempFilters] = useState(filters);

  const fetchProducts = async (searchValue: string) => {
    try {
      setLoadingProducts(true);
      const response = await axiosInstance.get(
        `${API_ENDPOINTS.PRODUCTS}?search=${searchValue}`
      );
      setProducts(
        response.data.data.map((product: any) => ({
          value: product.id.toString(),
          label: product.name.toString(),
        }))
      );
    } finally {
      setLoadingProducts(false);
    }
  };

  useEffect(() => {
    fetchProducts("");
  }, []);

  useEffect(() => {
    if (productSearchTerm) {
      fetchProducts(productSearchTerm);
    }
  }, [productSearchTerm]);

  const applyFilters = () => {
    setFilters(tempFilters);
  };

  const handleTempFilterChange = (name: string, value: string) => {
    setTempFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleProductChange = (selectedOption: any) => {
    handleTempFilterChange("product_id", selectedOption?.value || "");
  };

  const fetchInventory = async (page: number = 1) => {
    try {
      let url = `${API_ENDPOINTS.INVENTORIES}/egress?paginate=15&page=${page}&sort=desc&sortBy=created_at`;

      if (filters.created_at_from)
        url += `&created_at_from=${moment(
          p2e(filters.created_at_from),
          "jYYYY/jMM/jDD"
        ).format("YYYY-MM-DD")}`;
      if (filters.created_at_to)
        url += `&created_at_to=${moment(
          p2e(filters.created_at_to),
          "jYYYY/jMM/jDD"
        ).format("YYYY-MM-DD")}`;
      if (filters.product_id) url += `&product_id=${filters.product_id}`;

      await callApi("get", url, undefined, true);
      setSearchParams({ page: page.toString() });
    } catch (err) {
      console.log("خطا در دریافت لیست .");
    }
  };

  useEffect(() => {
    if (initialLoad) {
      setCurrentPage(1);
      fetchInventory(1);
      setInitialLoad(false);
    }
  }, []);

  useEffect(() => {
    if (!initialLoad) {
      fetchInventory(currentPage);
    }
  }, [currentPage]);

  useEffect(() => {
    if (!initialLoad) {
      setCurrentPage(1);
      fetchInventory(1);
    }
  }, [filters.created_at_from, filters.created_at_to, filters.product_id]);

  const handlePageChange = async (page: number) => {
    setCurrentPage(page);
  };

  return (
    <Layout>
      <h1 className="text-xl font-bold mb-2">گزارش خروج کالا</h1>
      <p className="text-gray-500 mb-6">
        در اینجا می توانید به گزارش کالا دسترسی داشته باشید
      </p>

      <div className="bg-white p-4 rounded-lg shadow-md">
        <InventoryExitFilters
          filters={tempFilters}
          onFilterChange={handleTempFilterChange}
          applyFilters={applyFilters}
          onProductChange={handleProductChange}
          onProductSearchChange={setProductSearchTerm}
          products={products}
          loadingProducts={loadingProducts}
        />

        <InventoryExitTable
          inventory={paginatedData?.data || []}
          isLoading={isLoading}
          isExit={true}
        />
      </div>

      {paginatedData && (
        <div className="mt-6">
          <Pagination
            currentPage={paginatedData.current_page}
            lastPage={paginatedData.last_page}
            onPageChange={handlePageChange}
          />
        </div>
      )}
    </Layout>
  );
}

export default InventoryExitList;
