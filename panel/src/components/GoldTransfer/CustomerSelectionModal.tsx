/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from "react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faTimes,
  faUserPlus,
  faSearch,
} from "@fortawesome/free-solid-svg-icons";
import CustomInput from "../ui/elements/CustomInput";
import axiosInstance from "../../services/api/axiosConfig";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import { Customer } from "../../utils/types/common.types";
import { toast } from "react-toastify";

interface CustomerSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectCustomer: (customer: Customer) => void;
}

const validationSchema = Yup.object({
  name: Yup.string()
    .min(2, "نام باید حداقل ۲ کاراکتر باشد")
    .required("نام الزامی است"),
  mobile: Yup.string()
    .matches(/^09\d{9}$/, "شماره موبایل نامعتبر است")
    .required("شماره موبایل الزامی است"),
});

const CustomerSelectionModal = ({
  isOpen,
  onClose,
  onSelectCustomer,
}: CustomerSelectionModalProps) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);

  useEffect(() => {
    if (isOpen) {
      searchCustomers("");
    }
  }, [isOpen]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (searchTerm) {
        searchCustomers(searchTerm);
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  const searchCustomers = async (query: string) => {
    setIsLoading(true);
    try {
      const response = await axiosInstance.get<{ data: Customer[] }>(
        `${API_ENDPOINTS.CUSTOMERS}?full_name=${query}`
      );
      setCustomers(response.data.data || []);
    } catch (error) {
      setCustomers([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateCustomer = async (values: any) => {
    setIsCreating(true);
    try {
      const response = await axiosInstance.post(API_ENDPOINTS.CUSTOMERS, {
        full_name: values.name,
        mobile: values.mobile,
      });
      // @ts-ignore
      const newCustomer: Customer = {
        id: response.data.data.id,
        full_name: response.data.data.full_name,
        mobile: response.data.data.mobile,
      };

      onSelectCustomer(newCustomer);
      toast.success("مشتری جدید با موفقیت ایجاد شد.");
      onClose();
      setShowCreateForm(false);
    }  finally {
      setIsCreating(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/30 bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b">
          <h3 className="text-xl font-semibold text-gray-900">
            {showCreateForm ? "ایجاد مشتری جدید" : "انتخاب مشتری"}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 p-2 rounded-full hover:bg-gray-100 transition-colors duration-200"
          >
            <FontAwesomeIcon icon={faTimes} />
          </button>
        </div>

        <div className="p-6">
          {!showCreateForm ? (
            <>
              {/* Search */}
              <div className="mb-6">
                <div className="relative">
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                    <FontAwesomeIcon
                      icon={faSearch}
                      className="h-5 w-5 text-gray-400"
                    />
                  </div>
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pr-10 pl-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#a27a25] focus:border-[#a27a25]"
                    placeholder="جستجو بر اساس نام..."
                  />
                </div>
              </div>

              {/* Create new customer button */}
              <div className="mb-4">
                <button
                  onClick={() => setShowCreateForm(true)}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-[#a27a25] text-white rounded-md hover:bg-yellow-700 transition-colors duration-300 gold-btn"
                >
                  <FontAwesomeIcon icon={faUserPlus} />
                  ایجاد مشتری جدید
                </button>
              </div>

              {/* Customer list */}
              <div className="space-y-2">
                {isLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#a27a25] mx-auto"></div>
                    <p className="mt-2 text-gray-600">در حال جستجو...</p>
                  </div>
                ) : customers.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    {searchTerm
                      ? "مشتری موردنظر یافت نشد"
                      : "لیست مشتریان خالی است"}
                  </div>
                ) : (
                  customers.map((customer) => (
                    <div
                      key={customer.id}
                      onClick={() => {
                        onSelectCustomer(customer);
                        onClose();
                      }}
                      className="p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-blue-50 hover:border-blue-300 transition-colors duration-200"
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <h4 className="font-medium text-gray-900">
                            {customer.full_name}
                          </h4>
                          <p className="text-sm text-gray-600">
                            {customer.mobile}
                          </p>
                        </div>
                        <button className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors duration-200">
                          انتخاب
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          ) : (
            <Formik
              initialValues={{ name: "", mobile: "" }}
              validationSchema={validationSchema}
              onSubmit={handleCreateCustomer}
            >
              {({ errors, touched }) => (
                <Form>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        نام و نام خانوادگی
                      </label>
                      <CustomInput
                        name="name"
                        type="text"
                        placeholder="نام کامل مشتری"
                        className="w-full"
                      />
                      {errors.name && touched.name && (
                        <div className="mt-1 text-sm text-red-600">
                          {errors.name}
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        شماره موبایل
                      </label>
                      <CustomInput
                        name="mobile"
                        type="text"
                        placeholder="09xxxxxxxxx"
                        className="w-full"
                      />
                      {errors.mobile && touched.mobile && (
                        <div className="mt-1 text-sm text-red-600">
                          {errors.mobile}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-3 mt-6">
                    <button
                      type="submit"
                      disabled={isCreating}
                      className="flex-1 bg-[#a27a25] text-white py-2 px-4 rounded-md hover:bg-yellow-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-300 gold-btn"
                    >
                      {isCreating ? "در حال ایجاد..." : "ایجاد مشتری"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowCreateForm(false)}
                      className="flex-1 bg-gray-500 text-white py-2 px-4 rounded-md hover:bg-gray-600 transition-colors duration-300"
                    >
                      بازگشت
                    </button>
                  </div>
                </Form>
              )}
            </Formik>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomerSelectionModal;
