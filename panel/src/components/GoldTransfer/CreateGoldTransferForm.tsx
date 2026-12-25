/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from "react";
import { Formik, Form, FieldArray } from "formik";
import * as Yup from "yup";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUserPlus,
  faCalendarAlt,
  faWeight,
  faUser,
  faTruck,
  faPlus,
  faTrash,
  faBox,
  faSave,
} from "@fortawesome/free-solid-svg-icons";
import CustomInput from "../ui/elements/CustomInput";
import PriceInput from "../ui/elements/PriceInput";
import DatePicker from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import DateObject from "react-date-object";
import { Customer } from "../../utils/types/common.types";
import { Product } from "../../services/dto/warehouse.dto";
import CustomerSelectionModal from "./CustomerSelectionModal";
import ProductSelector from "./ProductSelector";
import { CreateGoldTransferPayload } from "../../services/dto/goldTransfer.dto";
import { API_ENDPOINTS } from "../../services/api/apiEndpoints";
import { toast } from "react-toastify";
import useApi from "../../hooks/useApi";

interface GoldTransferItem {
  id: string;
  is_melted: boolean;
  product_id?: number | null;
  product?: Product | null;
  quantity?: number | null;
  gold_weight?: number | null;
  fineness?: number | null;
  notes: string;
}

const validationSchema = Yup.object({
  customer_id: Yup.number().required("انتخاب مشتری الزامی است"),
  supplier: Yup.string()
    .min(2, "نام تامین کننده باید حداقل ۲ کاراکتر باشد")
    .required("نام تامین کننده الزامی است"),
  transfer_date: Yup.string().required("تاریخ انتقال الزامی است"),
  description: Yup.string().max(500, "توضیحات نباید بیش از ۵۰۰ کاراکتر باشد"),
  items: Yup.array()
    .min(1, "حداقل یک کالا برای انتقال الزامی است")
    .of(
      Yup.object().shape({
        is_melted: Yup.boolean().required(),
        product_id: Yup.number().when("is_melted", {
          is: false,
          then: (schema) =>
            schema.required("انتخاب محصول برای کالا‌های غیر آبشده الزامی است"),
          otherwise: (schema) => schema.nullable(),
        }),
        quantity: Yup.number().when("is_melted", {
          is: false,
          then: (schema) =>
            schema
              .positive("تعداد باید مثبت باشد")
              .required("تعداد الزامی است"),
          otherwise: (schema) => schema.nullable(),
        }),
        gold_weight: Yup.number().when("is_melted", {
          is: true,
          then: (schema) =>
            schema
              .positive("وزن طلا باید مثبت باشد")
              .required("وزن طلا الزامی است"),
          otherwise: (schema) => schema.nullable(),
        }),
        fineness: Yup.number().when("is_melted", {
          is: true,
          then: (schema) =>
            schema
              .positive("عیار باید مثبت باشد")
              .max(1000, "عیار نباید بیش از ۱۰۰۰ باشد")
              .required("عیار الزامی است"),
          otherwise: (schema) => schema.nullable(),
        }),
        notes: Yup.string().max(255, "یادداشت نباید بیش از ۲۵۵ کاراکتر باشد"),
      })
    ),
});

interface CreateGoldTransferFormProps {
  onSuccess?: () => void;
}

const CreateGoldTransferForm = ({ onSuccess }: CreateGoldTransferFormProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
    null
  );
  const [transferDate, setTransferDate] = useState<DateObject | null>(null);
  const { callApi, isLoading } = useApi<any>();

  const initialValues = {
    customer_id: null,
    supplier: "",
    transfer_date: "",
    description: "",
    items: [
      {
        id: Math.random().toString(36).substr(2, 9),
        is_melted: true,
        gold_weight: null,
        fineness: 750,
        notes: "",
      },
    ] as GoldTransferItem[],
  };

  const generateItemId = () => Math.random().toString(36).substr(2, 9);

  const handleCustomerSelect = (customer: Customer) => {
    setSelectedCustomer(customer);
  };

  const handleSubmit = async (values: any, { resetForm }: any) => {
    const payload: CreateGoldTransferPayload = {
      customer_id: Number(values.customer_id),
      supplier: values.supplier,
      transfer_date: values.transfer_date,
      items: values.items.map((item: GoldTransferItem) => ({
        is_melted: item.is_melted,
        ...(item.is_melted
          ? {
              gold_weight: Number(item.gold_weight),
              fineness: Number(item.fineness),
            }
          : {
              product_id: Number(item.product_id),
              quantity: Number(item.quantity),
            }),
        notes: item.notes || "بدون توضیحات",
      })),
    };

    if (values.description && values.description.trim()) {
      payload.description = values.description.trim() || "بدون توضیحات";
    }

    await callApi("post", API_ENDPOINTS.GOLD_TRANSFERS, payload);
    toast.success("انتقال طلا با موفقیت ثبت شد.");
    resetForm();
    setSelectedCustomer(null);
    setTransferDate(null);
    onSuccess?.();
  };

  return (
    <div className="bg-white rounded-lg shadow-lg">
      <div className="p-6">
        <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
          validateOnChange={false}
          validateOnBlur={false}
        >
          {({ values, errors, touched, setFieldValue, validateForm }) => {
            useEffect(() => {
              if (selectedCustomer) {
                setFieldValue("customer_id", selectedCustomer.id);
              }
            }, [selectedCustomer, setFieldValue]);

            return (
              <Form>
                <div className="space-y-8">
                  {/* اطلاعات کلی */}
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-6 flex items-center gap-2">
                      <FontAwesomeIcon
                        icon={faUser}
                        className="text-[#a27a25]"
                      />
                      اطلاعات کلی
                    </h3>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* انتخاب مشتری */}
                      <div className="lg:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-3">
                          <FontAwesomeIcon
                            icon={faUser}
                            className="ml-2 text-[#a27a25]"
                          />
                          مشتری
                        </label>
                        <div className="flex gap-2">
                          {selectedCustomer ? (
                            <div className="flex-1 p-4 bg-green-50 border-2 border-green-200 rounded-lg">
                              <div className="flex justify-between items-center">
                                <div>
                                  <p className="font-medium text-green-800">
                                    {selectedCustomer.full_name}
                                  </p>
                                  <p className="text-sm text-green-600">
                                    {selectedCustomer.mobile}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedCustomer(null);
                                    setFieldValue("customer_id", null);
                                  }}
                                  className="text-red-600 hover:text-red-800 p-2 rounded-lg hover:bg-red-50 transition-all duration-200"
                                >
                                  <FontAwesomeIcon icon={faTrash} />
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex-1">
                              <button
                                type="button"
                                onClick={() => setIsModalOpen(true)}
                                className="w-full p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-[#a27a25] hover:bg-yellow-50 transition-all duration-200 text-center"
                              >
                                <FontAwesomeIcon
                                  icon={faUserPlus}
                                  className="text-[#a27a25] ml-2 text-lg"
                                />
                                انتخاب یا ایجاد مشتری
                              </button>
                            </div>
                          )}
                        </div>
                        {errors.customer_id && touched.customer_id && (
                          <div className="mt-2 text-sm text-red-600 bg-red-50 p-2 rounded">
                            {errors.customer_id}
                          </div>
                        )}
                      </div>

                      {/* تامین کننده */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-3">
                          <FontAwesomeIcon
                            icon={faTruck}
                            className="ml-2 text-[#a27a25]"
                          />
                          تامین کننده
                        </label>
                        <CustomInput
                          name="supplier"
                          type="text"
                          placeholder="نام تامین کننده"
                          className="w-full h-12"
                        />
                        {errors.supplier && touched.supplier && (
                          <div className="mt-2 text-sm text-red-600 bg-red-50 p-2 rounded">
                            {errors.supplier}
                          </div>
                        )}
                      </div>

                      {/* تاریخ انتقال */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-3">
                          <FontAwesomeIcon
                            icon={faCalendarAlt}
                            className="ml-2 text-[#a27a25]"
                          />
                          تاریخ انتقال
                        </label>
                        <DatePicker
                          calendar={persian}
                          locale={persian_fa}
                          value={transferDate}
                          onChange={(value: DateObject | null) => {
                            setTransferDate(value);
                            const miladi =
                              value?.toDate()?.toISOString().slice(0, 10) || "";
                            setFieldValue("transfer_date", miladi);
                          }}
                          calendarPosition="bottom-center"
                          placeholder="انتخاب تاریخ"
                          inputClass="w-full h-12 px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-[#a27a25] focus:border-[#a27a25] transition-all duration-200"
                        />
                        {errors.transfer_date && touched.transfer_date && (
                          <div className="mt-2 text-sm text-red-600 bg-red-50 p-2 rounded">
                            {errors.transfer_date}
                          </div>
                        )}
                      </div>

                      {/* توضیحات */}
                      <div className="lg:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-3">
                          توضیحات (اختیاری)
                        </label>
                        <textarea
                          name="description"
                          value={values.description}
                          onChange={(e) =>
                            setFieldValue("description", e.target.value)
                          }
                          rows={3}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-[#a27a25] focus:border-[#a27a25] transition-all duration-200"
                          placeholder="توضیحات اضافی در مورد انتقال طلا..."
                        />
                        {errors.description && touched.description && (
                          <div className="mt-2 text-sm text-red-600 bg-red-50 p-2 rounded">
                            {errors.description}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* کالا‌ها */}
                  <div>
                    <div className="shadow-red-500 flex justify-between items-center mb-6">
                      <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                        <FontAwesomeIcon
                          icon={faBox}
                          className="text-[#a27a25]"
                        />
                        کالا‌های انتقال
                      </h3>
                    </div>

                    <FieldArray name="items">
                      {({ push, remove }) => (
                        <>
                          {values.items.map((item, index) => (
                            <div
                              key={item.id}
                              className="bg-white border border-gray-200 rounded-lg p-6 mb-6 shadow-sm"
                            >
                              <div className="flex justify-between items-center mb-6">
                                <h4 className="font-medium text-gray-800 text-lg">
                                  کالا {index + 1}
                                </h4>
                                {values.items.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => remove(index)}
                                    className="text-red-600 hover:text-red-800 p-2 rounded-lg hover:bg-red-50 transition-all duration-200"
                                  >
                                    <FontAwesomeIcon icon={faTrash} />
                                  </button>
                                )}
                              </div>

                              {/* نوع کالا */}
                              <div className="mb-6">
                                <label className="block text-sm font-medium text-gray-700 mb-4">
                                  نوع کالا
                                </label>
                                <div className="flex gap-6">
                                  <label className="flex items-center cursor-pointer p-3 border border-gray-200 rounded-lg hover:bg-orange-50 hover:border-orange-300 transition-all duration-200">
                                    <input
                                      type="radio"
                                      name={`items.${index}.is_melted`}
                                      value="true"
                                      checked={item.is_melted === true}
                                      onChange={() => {
                                        setFieldValue(
                                          `items.${index}.is_melted`,
                                          true
                                        );
                                        setFieldValue(
                                          `items.${index}.product_id`,
                                          null
                                        );
                                        setFieldValue(
                                          `items.${index}.product`,
                                          null
                                        );
                                        setFieldValue(
                                          `items.${index}.quantity`,
                                          null
                                        );
                                      }}
                                      className="ml-3"
                                    />
                                    طلای آبشده
                                  </label>
                                  <label className="flex items-center cursor-pointer p-3 border border-gray-200 rounded-lg hover:bg-blue-50 hover:border-blue-300 transition-all duration-200">
                                    <input
                                      type="radio"
                                      name={`items.${index}.is_melted`}
                                      value="false"
                                      checked={item.is_melted === false}
                                      onChange={() => {
                                        setFieldValue(
                                          `items.${index}.is_melted`,
                                          false
                                        );
                                        setFieldValue(
                                          `items.${index}.gold_weight`,
                                          null
                                        );
                                        setFieldValue(
                                          `items.${index}.fineness`,
                                          null
                                        );
                                      }}
                                      className="ml-3"
                                    />
                                    محصول
                                  </label>
                                </div>
                              </div>

                              <hr className="my-6 border-gray-200" />

                              {item.is_melted ? (
                                // فیلدهای طلای آب شده
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                  <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-3">
                                      <FontAwesomeIcon
                                        icon={faWeight}
                                        className="ml-2 text-[#a27a25]"
                                      />
                                      وزن طلا (گرم)
                                    </label>
                                    <PriceInput
                                      name={`items.${index}.gold_weight`}
                                      placeholder="0.00"
                                      className="w-full h-12"
                                      decimalScale={2}
                                      allowNegative={false}
                                    />
                                    {(errors as any).items?.[index]
                                      ?.gold_weight && (
                                      <div className="mt-2 text-sm text-red-600 bg-red-50 p-2 rounded">
                                        {
                                          (errors as any).items[index]
                                            .gold_weight
                                        }
                                      </div>
                                    )}
                                  </div>
                                  <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-3">
                                      عیار
                                    </label>
                                    <PriceInput
                                      name={`items.${index}.fineness`}
                                      placeholder="750"
                                      className="w-full h-12"
                                      decimalScale={0}
                                      allowNegative={false}
                                    />
                                    {(errors as any).items?.[index]
                                      ?.fineness && (
                                      <div className="mt-2 text-sm text-red-600 bg-red-50 p-2 rounded">
                                        {(errors as any).items[index].fineness}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              ) : (
                                // فیلدهای محصول
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                  <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-3">
                                      <FontAwesomeIcon
                                        icon={faBox}
                                        className="ml-2 text-[#a27a25]"
                                      />
                                      محصول
                                    </label>
                                    <ProductSelector
                                      selectedProduct={item.product || null}
                                      onProductSelect={(product) => {
                                        setFieldValue(
                                          `items.${index}.product`,
                                          product
                                        );
                                        setFieldValue(
                                          `items.${index}.product_id`,
                                          product?.id || null
                                        );
                                      }}
                                    />
                                    {(errors as any).items?.[index]
                                      ?.product_id && (
                                      <div className="mt-2 text-sm text-red-600 bg-red-50 p-2 rounded">
                                        {
                                          (errors as any).items[index]
                                            .product_id
                                        }
                                      </div>
                                    )}
                                  </div>
                                  <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-3">
                                      تعداد
                                    </label>
                                    <PriceInput
                                      name={`items.${index}.quantity`}
                                      placeholder="1"
                                      className="w-full h-12"
                                      decimalScale={0}
                                      allowNegative={false}
                                    />
                                    {(errors as any).items?.[index]
                                      ?.quantity && (
                                      <div className="mt-2 text-sm text-red-600 bg-red-50 p-2 rounded">
                                        {(errors as any).items[index].quantity}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              )}

                              {/* یادداشت */}
                              <div className="mt-6">
                                <label className="block text-sm font-medium text-gray-700 mb-3">
                                  یادداشت (اختیاری)
                                </label>
                                <textarea
                                  name={`items.${index}.notes`}
                                  value={item.notes}
                                  onChange={(e) =>
                                    setFieldValue(
                                      `items.${index}.notes`,
                                      e.target.value
                                    )
                                  }
                                  rows={2}
                                  className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-[#a27a25] focus:border-[#a27a25] transition-all duration-200"
                                  placeholder="یادداشت اضافی..."
                                />
                                {(errors as any).items?.[index]?.notes && (
                                  <div className="mt-2 text-sm text-red-600 bg-red-50 p-2 rounded">
                                    {(errors as any).items[index].notes}
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}

                          {/* دکمه افزودن کالا جدید */}
                          <div className="flex gap-4 mb-6">
                            <button
                              type="button"
                              onClick={() =>
                                push({
                                  id: generateItemId(),
                                  is_melted: true,
                                  gold_weight: null,
                                  fineness: 750,
                                  notes: "",
                                })
                              }
                              className="flex items-center gap-3 px-6 py-3 border-2 border-orange-300 text-orange-700 rounded-lg hover:bg-orange-50 hover:border-orange-400 transition-all duration-200 shadow-sm"
                            >
                              <FontAwesomeIcon icon={faPlus} />
                              طلای آبشده
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                push({
                                  id: generateItemId(),
                                  is_melted: false,
                                  product_id: null,
                                  product: null,
                                  quantity: null,
                                  notes: "",
                                })
                              }
                              className="flex items-center gap-3 px-6 py-3 border-2 border-blue-300 text-blue-700 rounded-lg hover:bg-blue-50 hover:border-blue-400 transition-all duration-200 shadow-sm"
                            >
                              <FontAwesomeIcon icon={faPlus} />
                              محصول
                            </button>
                          </div>
                        </>
                      )}
                    </FieldArray>

                    {(errors as any).items &&
                      typeof (errors as any).items === "string" && (
                        <div className="mt-2 text-sm text-red-600 bg-red-50 p-3 rounded">
                          {(errors as any).items}
                        </div>
                      )}
                  </div>

                  {/* دکمه ثبت */}
                  <div className="flex justify-end pt-6 border-t border-gray-200">
                    <button
                      type="submit"
                      disabled={isLoading}
                      onClick={() => validateForm()}
                      className="px-8 py-4 bg-gradient-to-r from-[#a27a25] to-[#c4941f] text-white rounded-lg hover:from-[#8b6420] hover:to-[#a67d1b] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 flex items-center gap-3 shadow-lg hover:shadow-xl"
                    >
                      {isLoading ? (
                        <>
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                          در حال ثبت...
                        </>
                      ) : (
                        <>
                          <FontAwesomeIcon icon={faSave} />
                          ثبت انتقال
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </Form>
            );
          }}
        </Formik>
      </div>

      {/* Modal */}
      <CustomerSelectionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSelectCustomer={handleCustomerSelect}
      />
    </div>
  );
};

export default CreateGoldTransferForm;
