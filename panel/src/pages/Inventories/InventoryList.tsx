/* eslint-disable @typescript-eslint/no-explicit-any */
//@ts-nocheck
import { useEffect, useState } from "react";
import Layout from "../../components/shared/Layout";
import useApi from "../../hooks/useApi";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import Pagination from "../../components/shared/Pagination";
import { useSearchParams } from "react-router";
import { toast } from "react-toastify";
import axiosInstance from "../../services/api/axiosConfig";
import InventoryTable from "../../components/inventory/InventoryTable";
import InventoryFilters from "../../components/inventory/InventoryFilters";
import useDebounce from "../../hooks/useDebounce";

function InventoryList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialPage = parseInt(searchParams.get("page") || "1");
  const [currentPage, setCurrentPage] = useState(initialPage);
  const { paginatedData, isLoading, callApi } = useApi<any>();
  const [categories, setCategories] = useState<any[]>([]);
  const [initialLoad, setInitialLoad] = useState(true);
  const [products, setProducts] = useState<any[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);

  const [filters, setFilters] = useState({
    product_id: "",
    weight: "",
  });
  const [productSearchTerm, setProductSearchTerm] = useState("");
  const debouncedProductSearchTerm = useDebounce(productSearchTerm, 500);
  const debouncedWeight = useDebounce(filters.weight, 1000);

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
    if (debouncedProductSearchTerm) {
      fetchProducts(debouncedProductSearchTerm);
    }
  }, [debouncedProductSearchTerm]);

  useEffect(() => {
    fetchProducts("");
  }, []);

  // const fetchInventory = async (page: number = 1) => {
  //   try {
  //     let url = `${API_ENDPOINTS.INVENTORIES}`;
  //     const queryParams = new URLSearchParams();

  //     if (!filters.product_id && !debouncedWeight) {
  //       queryParams.append("paginate", "15");
  //       queryParams.append("page", page.toString());
  //     }

  //     if (filters.product_id)
  //       queryParams.append("product_id", filters.product_id);
  //     if (debouncedWeight) queryParams.append("weight", debouncedWeight);

  //     url += `?${queryParams.toString()}`;

  //     await callApi("get", url, undefined, true);
  //     setSearchParams({ page: page.toString() });
  //   } catch (err) {
  //     console.error("Error fetching inventory:", err);
  //     toast.error("خطا در دریافت لیست ");
  //   }
  // };
  const fetchInventory = async (page: number = 1) => {
    let url = `${API_ENDPOINTS.INVENTORIES}?paginate=15&page=${page}`;
    if (filters.product_id) url += `&product_id=${filters.product_id}`;
    if (debouncedWeight) url += `&weight=${debouncedWeight}`;

    await callApi("get", url, undefined, true);
    setSearchParams({ page: page.toString() });
  };
  const fetchCategories = async () => {
    const response = await axiosInstance.get<{
      data: any[];
    }>(API_ENDPOINTS.CATEGORIES);
    setCategories(response?.data?.data);
  };

  useEffect(() => {
    if (initialLoad) {
      setCurrentPage(1);
      fetchInventory(1);
      setInitialLoad(false);
    }
  }, [filters]);

  useEffect(() => {
    if (!initialLoad) {
      fetchInventory(currentPage);
    }
    fetchCategories();
  }, [currentPage]);

  useEffect(() => {
    if (!initialLoad) {
      setCurrentPage(1);
      fetchInventory(1);
    }
  }, [filters.product_id, debouncedWeight]);

  const handlePageChange = async (page: number) => {
    setCurrentPage(page);
  };

  const handleFilterChange = (name: string, value: string) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleProductChange = (selectedOption: any) => {
    handleFilterChange("product_id", selectedOption?.value || "");
  };

  const handleDeleteInventory = async (wageId: number) => {
    await callApi(
      "delete",
      `${API_ENDPOINTS.INVENTORIES}?inventory_id=${wageId}`
    );
    await fetchInventory(currentPage);
    toast.success("اجرت با موفقیت حذف شد.");

  };

  return (
    <Layout>
      <h1 className="text-xl font-bold mb-2">لیست موجودی کالا</h1>
      <p className="text-gray-500 mb-6">
        در اینجا می توانید به لیست موجودی کالا دسترسی داشته باشید
      </p>

      <div className="bg-white p-4 rounded-lg shadow-md">
        <InventoryFilters
          filters={filters}
          onFilterChange={handleFilterChange}
          onProductChange={handleProductChange}
          onProductSearchChange={setProductSearchTerm}
          products={products}
          loadingProducts={loadingProducts}
        />
        <InventoryTable
          inventory={paginatedData?.data || []}
          categories={categories}
          onDeleteInventory={handleDeleteInventory}
          fetchInventory={() => fetchInventory(currentPage)}
          isLoading={isLoading}
          currentPage={currentPage}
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

export default InventoryList;
