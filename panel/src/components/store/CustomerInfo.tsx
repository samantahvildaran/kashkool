import React from "react";
import Select from "react-select";
import { Customer } from "../../utils/types/common.types";
import Loading from "../ui/elements/Loading";

interface CustomerInfoProps {
  customerMode: "search" | "new";
  setCustomerMode: (mode: "search" | "new") => void;
  mobile: string | null;
  setMobile: (mobile: string | null) => void;
  fullName: string;
  setFullName: (name: string) => void;
  customerSearchResults: Customer[];
  selectedCustomer: Customer | null;
  setSelectedCustomer: (customer: Customer | null) => void;
}

const CustomerInfo: React.FC<CustomerInfoProps> = ({
  customerMode,
  setCustomerMode,
  mobile,
  setMobile,
  fullName,
  setFullName,
  customerSearchResults,
  selectedCustomer,
  setSelectedCustomer,
}) => {
  return (
    <div className="mb-4 border p-3 rounded-lg border-gray-200">
      <h3 className="font-semibold text-gray-700 mb-2">اطلاعات مشتری</h3>
      <div className="flex gap-2 mb-3 text-sm">
        <label className="flex items-center gap-1">
          <input
            type="radio"
            name="customerMode"
            checked={customerMode === "search"}
            onChange={() => {
              setCustomerMode("search");
              setSelectedCustomer(null);
              setMobile("");
              setFullName("");
            }}
          />
          جستجو در مشتریان
        </label>
        <label className="flex items-center gap-1">
          <input
            type="radio"
            name="customerMode"
            checked={customerMode === "new"}
            onChange={() => {
              setCustomerMode("new");
              setSelectedCustomer(null);
              setMobile("");
              setFullName("");
            }}
          />
          مشتری جدید
        </label>
      </div>
      {customerMode === "search" ? (
        <>
          <div className="mb-3">
            <Select
              options={customerSearchResults.map((customer) => ({
                value: customer.id,
                label: `${customer.mobile} - ${
                  customer.full_name || "بدون نام"
                }`,
              }))}
              value={
                selectedCustomer
                  ? {
                      value: selectedCustomer.id,
                      label: `${selectedCustomer.mobile} - ${
                        selectedCustomer.full_name || "بدون نام"
                      }`,
                    }
                  : null
              }
              onInputChange={(value) => setMobile(value)}
              onChange={(selectedOption) => {
                if (selectedOption) {
                  const customer = customerSearchResults.find(
                    (cust) => cust.id === selectedOption.value
                  );
                  if (customer) {
                    setSelectedCustomer(customer);
                    setMobile(customer.mobile);
                    setFullName(customer.full_name);
                  }
                } else {
                  setSelectedCustomer(null);
                  setMobile("");
                  setFullName("");
                }
              }}
              isClearable
              placeholder="جستجوی مشتری با شماره موبایل..."
              noOptionsMessage={() => "مشتری یافت نشد"}
              loadingMessage={() => <Loading />}
              className="react-select-container text-sm"
              classNamePrefix="react-select"
            />
          </div>

          <div className="mb-3">
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full border border-gray-300 rounded-lg p-2 px-3 text-sm"
              placeholder="نام و نام خانوادگی"
            />
          </div>
        </>
      ) : (
        <>
          <div className="mb-3">
            <input
              type="text"
              value={fullName || ""}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full border border-gray-300 rounded-lg p-2 px-3"
              placeholder="نام و نام خانوادگی *"
              required
            />
          </div>

          <div className="mb-3">
            <input
              type="text"
              value={mobile || ""}
              onChange={(e) => setMobile(e.target.value)}
              className="w-full border border-gray-300 rounded-lg p-2 px-3"
              placeholder="شماره موبایل *"
              required
            />
          </div>
        </>
      )}
    </div>
  );
};

export default CustomerInfo;
