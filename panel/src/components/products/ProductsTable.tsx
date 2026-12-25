import { Link, useSearchParams } from "react-router";
import { Product } from "../../utils/types/common.types";
import { EditIcon, NotFountIcon, TrashIcon } from "../ui/icons";
import ConfirmModal from "../shared/ConfirmModal";
import { useState } from "react";
import Loading from "../ui/elements/Loading";
import formatJalaliDate from "../../utils/formatData";
import { toast } from "react-toastify";

interface ProductsTableProps {
  products: Product[];
  onDeleteProduct: (productId: number) => void;
  onToggleStatus: (productId: number) => void;
  isLoading?: boolean;
  selectedCategory?: string;
}

const ProductsTable = ({
  products,
  onDeleteProduct,
  isLoading,
  selectedCategory,
}: ProductsTableProps) => {
  const [searchParams] = useSearchParams();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<number | null>(
    null
  );
  const handleDeleteClick = (userId: number) => {
    setSelectedProductId(userId);
    setIsModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (selectedProductId) {
      await onDeleteProduct(selectedProductId);
      setIsModalOpen(false);
    }
  };

  const getStatusText = (activatedAt: string | null) => {
    return activatedAt ? "فعال" : "غیرفعال";
  };

  const getStatusColor = (activatedAt: string | null) => {
    return activatedAt
      ? "bg-green-100 text-green-800"
      : "bg-red-100 text-red-800";
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loading />
      </div>
    );
  }
  return (
    <>
      <div className="overflow-x-auto hide-scrollbar mt-4">
        <div className="printable-area">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  نام محصول
                </th>
                <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  دسته‌بندی‌
                </th>
                <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  وزن
                </th>
                <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  عیار
                </th>
                <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider  operations-column">
                  وضعیت
                </th>
                <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider  operations-column">
                  آخرین بروزرسانی
                </th>
                <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider  operations-column">
                  عملیات
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {products?.length !== 0 ? (
                products?.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 flex items-center gap-3">
                      <img
                        src={
                          product.pictures?.[0]?.link ||
                          "/images/default-image.png"
                        }
                        alt={product.name}
                        onError={(e) =>
                          (e.currentTarget.src = "/images/default-image.png")
                        }
                        className="w-12 h-12 object-cover rounded"
                      />
                      <div>
                        <div className="font-medium text-gray-800">
                          {product.name}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {product.category?.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {product.weight} گرم
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {product.fineness}
                    </td>
                    {/*  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <ToggleSwitch
                      checked={product.is_special}
                      onChange={() => onToggleStatus(product.id)}
                      label={product.is_special ? "بله" : "خیر"}
                    />
                  </td> */}
                    <td className="px-6 py-4 whitespace-nowrap operations-column">
                      <span
                        className={`px-2 py-1 text-xs rounded-full ${getStatusColor(
                          product.activated_at
                        )}`}
                      >
                        {getStatusText(product.activated_at)}
                      </span>
                    </td>
                    <th className="px-2 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider  operations-column">
                      {formatJalaliDate(product.updated_at as string, {
                        includeDate: true,
                      }) || "-"}
                    </th>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium flex operations-column">
                      <Link
                        to={`/products/${
                          product?.category?.formula?.slug ===
                          "formula_type_melted"
                            ? `emami-coin/${product.id}/edit?backPage=${
                                searchParams.get("page") ?? 1
                              }`
                            : product?.category?.formula?.slug ===
                              "formula_type_silver_bar"
                            ? `silver-bar/${
                                product.id
                              }/edit?category=${selectedCategory}&backPage=${
                                searchParams.get("page") ?? 1
                              }`
                            : `${
                                product.id
                              }/edit?category=${selectedCategory}&backPage=${
                                searchParams.get("page") ?? 1
                              }`
                        }`}
                        className="text-blue-600 hover:text-blue-900 ml-3"
                      >
                        <EditIcon />
                      </Link>
                      <button
                        onClick={() => handleDeleteClick(product.id)}
                        className="text-red-600 hover:text-red-900 ml-3"
                      >
                        <TrashIcon />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-gray-500">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <NotFountIcon />
                      <span className="text-lg font-medium">
                        هیچ محصولی یافت نشد
                      </span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onConfirm={handleConfirmDelete}
        title="حذف محصول"
        message="آیا از حذف این محصول مطمئن هستید؟ این عمل غیرقابل بازگشت است."
      />
    </>
  );
};

export default ProductsTable;
