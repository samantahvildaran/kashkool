/* eslint-disable @typescript-eslint/no-explicit-any */
import React from "react";
import Select from "react-select";
import { NumericFormat } from "react-number-format";
import { DiscountType } from "../../utils/types/common.types";
import Loading from "../ui/elements/Loading";

interface PaymentAndDiscountProps {
  paymentTypes: any[];
  paymentType: number | null;
  setPaymentType: (type: number | null) => void;
  type: string;
  hasDiscount: "0" | "1" | "2";
  onChangeHasDiscount: (num: "0" | "1" | "2") => void;
  discountCode: string;
  setDiscountCode: (code: string) => void;
  discountSearchResults: any[];
  isSearchingDiscounts: boolean;
  searchDiscounts: (query: string) => void;
  discountTypes: DiscountType[];
  discountType: number | undefined;
  setDiscountType: (type: number | undefined) => void;
  discountValue: string;
  setDiscountValue: (value: string) => void;
}

const PaymentAndDiscount: React.FC<PaymentAndDiscountProps> = ({
  paymentTypes,
  paymentType,
  setPaymentType,
  type,
  hasDiscount,
  onChangeHasDiscount,
  discountCode,
  setDiscountCode,
  discountSearchResults,
  isSearchingDiscounts,
  searchDiscounts,
  discountTypes,
  discountType,
  setDiscountType,
  discountValue,
  setDiscountValue,
}) => {
  return (
    <>
      <div className="mb-4 rounded-lg border border-gray-200 p-3">
        <h3 className="font-semibold text-gray-700 mb-2">نحوه تسویه *</h3>
        <ul className="text-sm text-gray-600 space-y-2">
          {paymentTypes &&
            paymentTypes?.map((item) => {
              if (item?.slug !== "payment_type_gateway") {
                return (
                  <li key={item?.id} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="payment"
                      id={`payment-${item?.id}`}
                      checked={paymentType === item?.id}
                      onChange={() => setPaymentType(item?.id)}
                    />
                    <label htmlFor={`payment-${item?.id}`}>{item?.name}</label>
                  </li>
                );
              }
              return null;
            })}
        </ul>
      </div>

      {type === "sell" && (
        <div className="mb-4 rounded-lg border border-gray-200 p-3">
          <h3 className="font-semibold text-gray-700 mb-2">تخفیف</h3>

          <div className="flex gap-2 mb-6 text-xs">
            <label className="flex items-center gap-1">
              <input
                type="radio"
                name="discount"
                checked={hasDiscount === "0"}
                onChange={() => onChangeHasDiscount("0")}
              />
              بدون تخفیف
            </label>
            <label className="flex items-center gap-1">
              <input
                type="radio"
                name="discount"
                checked={hasDiscount === "1"}
                onChange={() => onChangeHasDiscount("1")}
              />
              تخفیف با کد
            </label>
            <label className="flex items-center gap-1">
              <input
                type="radio"
                name="discount"
                checked={hasDiscount === "2"}
                onChange={() => onChangeHasDiscount("2")}
              />
              تخفیف دستی
            </label>
          </div>

          {hasDiscount === "1" && (
            <div className="flex gap-2">
              <Select
                value={
                  discountCode
                    ? discountSearchResults
                        .map((discount) => ({
                          value: discount.id,
                          label: `${discount.code} - ${discount.name}`,
                        }))
                        .find((option) => option.label.startsWith(discountCode))
                    : null
                }
                options={discountSearchResults.map((discount) => ({
                  value: discount.id,
                  label: `${discount.code} - ${discount.name}`,
                }))}
                onInputChange={(value) => {
                  searchDiscounts(value);
                }}
                onChange={(selectedOption) => {
                  if (selectedOption) {
                    const selectedDiscount = discountSearchResults.find(
                      (discount) => discount.id === selectedOption.value
                    );
                    if (selectedDiscount) {
                      setDiscountCode(selectedDiscount.code);
                    }
                  } else {
                    setDiscountCode("");
                  }
                }}
                isClearable
                placeholder="جستجوی کد تخفیف..."
                noOptionsMessage={() => "کد تخفیف یافت نشد"}
                loadingMessage={() => <Loading />}
                isLoading={isSearchingDiscounts}
                className="react-select-container flex-1"
                classNamePrefix="react-select"
              />
            </div>
          )}

          {hasDiscount === "2" && (
            <div className="space-y-3">
              <div className="flex gap-5">
                {discountTypes?.map((item) => {
                  return (
                    <label key={item?.id} className="flex items-center gap-1">
                      <input
                        type="radio"
                        name="discountType"
                        checked={discountType === item?.id}
                        onChange={() => {
                          setDiscountType(item?.id);
                        }}
                      />
                      {item?.name}
                    </label>
                  );
                })}
              </div>

              <div className="flex gap-2">
                <NumericFormat
                  value={discountValue || ""}
                  onValueChange={(e) => setDiscountValue(e.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  thousandSeparator="/"
                  type="text"
                />
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default PaymentAndDiscount;
