import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faWeight,
  faUser,
  faTruck,
  faCalendarAlt,
  faFileText,
} from "@fortawesome/free-solid-svg-icons";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import useApi from "../../hooks/useApi";
import Loading from "../../components/ui/elements/Loading";
import { toast } from "react-toastify";
import Layout from "../../components/shared/Layout";
import formatJalaliDate from "../../utils/formatData";

interface GoldTransferDetailItem {
  id: number;
  is_melted: boolean;
  product_id?: number | null;
  product?: {
    id: number;
    name: string;
    code: string;
  } | null;
  quantity?: number | null;
  gold_weight?: number | null;
  fineness?: number | null;
  notes: string;
}

interface GoldTransferDetail {
  id: number;
  transfer_code: string;
  customer_id: number;
  supplier: string;
  transfer_date: string;
  description?: string;
  total_weight: number;
  total_amount: number;
  created_at: string;
  updated_at: string;
  customer: {
    id: number;
    full_name: string;
    phone: string;
    mobile: string;
  };
  items: GoldTransferDetailItem[];
}

const GoldTransferDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [transferDetail, setTransferDetail] =
    useState<GoldTransferDetail | null>(null);
  const { callApi, isLoading } = useApi<any>();

  useEffect(() => {
    if (id) {
      fetchTransferDetails();
    }
  }, [id]);

  const fetchTransferDetails = async () => {
    try {
      const response = await callApi(
        "get",
        `${API_ENDPOINTS.GOLD_TRANSFER_SHOW}?id=${id}`
      );
      if (response.success && response?.data?.[0]) {
        setTransferDetail(response.data[0]);
      } else {
        toast.error("جزئیات انتقال یافت نشد.");
        navigate("/gold-transfers");
      }
    } catch (error) {
      navigate("/gold-transfers");
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("fa-IR");
  };

  const formatNumber = (number: number) => {
    return number.toLocaleString().replaceAll(",", "/");
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loading />
      </div>
    );
  }

  if (!transferDetail) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold text-gray-700 mb-4">
          انتقال یافت نشد
        </h2>
        <button
          onClick={() => navigate("/gold-transfers")}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          بازگشت به لیست انتقالات
        </button>
      </div>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
              جزئیات انتقال طلا
            </h1>
            <p className="mt-1 text-gray-600">
              کد انتقال: {transferDetail.transfer_code}
            </p>
          </div>
          <button
            onClick={() => navigate("/gold-transfers")}
            className="flex items-center gap-2 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-md transition-colors duration-200"
          >
            <FontAwesomeIcon icon={faArrowLeft} />
            بازگشت
          </button>
        </div>

        {/* اطلاعات کلی */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            اطلاعات کلی
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* اطلاعات مشتری */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <FontAwesomeIcon
                  icon={faUser}
                  className="ml-2 text-[#a27a25]"
                />
                مشتری
              </label>
              <div className="bg-gray-50 rounded-md p-3">
                <p className="font-medium text-gray-900">
                  {transferDetail.customer.full_name}
                </p>
                <p className="text-sm text-gray-600">
                  {transferDetail.customer.mobile ||
                    transferDetail.customer.phone}
                </p>
              </div>
            </div>

            {/* تامین کننده */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <FontAwesomeIcon
                  icon={faTruck}
                  className="ml-2 text-[#a27a25]"
                />
                تامین کننده
              </label>
              <div className="bg-gray-50 rounded-md p-3">
                <p className="text-gray-900">{transferDetail.supplier}</p>
              </div>
            </div>

            {/* تاریخ انتقال */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <FontAwesomeIcon
                  icon={faCalendarAlt}
                  className="ml-2 text-[#a27a25]"
                />
                تاریخ انتقال
              </label>
              <div className="bg-gray-50 rounded-md p-3">
                <p className="text-gray-900">
                  {formatJalaliDate(transferDetail.transfer_date, {
                    includeDate: true,
                  })}
                </p>
              </div>
            </div>

            {/* وزن کل */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <FontAwesomeIcon
                  icon={faWeight}
                  className="ml-2 text-[#a27a25]"
                />
                وزن کل
              </label>
              <div className="bg-blue-50 rounded-md p-3">
                <p className="text-lg font-bold text-blue-600">
                  {formatNumber(+transferDetail.total_weight)} گرم
                </p>
              </div>
            </div>

            {/* تاریخ ثبت */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <FontAwesomeIcon
                  icon={faCalendarAlt}
                  className="ml-2 text-[#a27a25]"
                />
                تاریخ ثبت
              </label>
              <div className="bg-gray-50 rounded-md p-3">
                <p className="text-gray-900">
                  {formatJalaliDate(transferDetail.created_at, {
                    includeDate: true,
                  })}
                </p>
              </div>
            </div>
          </div>

          {/* توضیحات */}
          {transferDetail.description && (
            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <FontAwesomeIcon
                  icon={faFileText}
                  className="ml-2 text-[#a27a25]"
                />
                توضیحات
              </label>
              <div className="bg-yellow-50 rounded-md p-3">
                <p className="text-gray-700 leading-relaxed">
                  {transferDetail.description}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* کالا‌های انتقال */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            کالا‌های انتقال ({transferDetail.items.length} کالا)
          </h2>

          <div className="space-y-4">
            {transferDetail.items.map((item, index) => (
              <div
                key={item.id}
                className="border border-gray-200 rounded-lg p-4"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div>
                    <h3 className="font-semibold text-gray-800">
                      کالا {index + 1}
                    </h3>
                    <span
                      className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                        item.is_melted
                          ? "bg-orange-100 text-orange-800"
                          : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      {item.is_melted ? "طلای آبشده" : "محصول"}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {item.is_melted ? (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          وزن طلا (گرم)
                        </label>
                        <div className="bg-gray-50 rounded-md p-2">
                          <p className="font-semibold text-gray-900">
                            {formatNumber(Number(item.gold_weight))}
                          </p>
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          عیار
                        </label>
                        <div className="bg-gray-50 rounded-md p-2">
                          <p className="font-semibold text-gray-900">
                            {formatNumber(item.fineness || 0)}
                          </p>
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          محصول
                        </label>
                        <div className="bg-gray-50 rounded-md p-2">
                          <p className="font-semibold text-gray-900">
                            {item.product?.name || "نامشخص"}
                          </p>
                          {item.product?.code && (
                            <p className="text-sm text-gray-600">
                              کد: {item.product.code}
                            </p>
                          )}
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          تعداد
                        </label>
                        <div className="bg-gray-50 rounded-md p-2">
                          <p className="font-semibold text-gray-900">
                            {formatNumber(item.quantity || 0)}
                          </p>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {item.notes && (
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      یادداشت
                    </label>
                    <div className="bg-gray-50 rounded-md p-2">
                      <p className="text-gray-700">{item.notes}</p>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default GoldTransferDetails;
