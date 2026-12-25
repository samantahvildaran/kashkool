/* eslint-disable @typescript-eslint/no-explicit-any */
import React from 'react';
import Select from 'react-select';
import Loading from '../ui/elements/Loading';

interface OrderReturnSectionProps {
  orderId: string;
  setOrderId: (id: string) => void;
  orderSearchResults: any[];
  selectedReturnOrder: any;
  setSelectedReturnOrder: (order: any) => void;
}

const OrderReturnSection: React.FC<OrderReturnSectionProps> = ({
  setOrderId,
  orderSearchResults,
  selectedReturnOrder,
  setSelectedReturnOrder,
}) => {
  return (
    <div className="mb-4 rounded-lg border border-gray-200 p-3">
      <h3 className="font-semibold text-gray-700 mb-2">
        شماره سفارش بازگشتی
      </h3>
      <Select
        value={
          selectedReturnOrder
            ? {
                value: selectedReturnOrder.id,
                label: `سفارش #${selectedReturnOrder.invoice_number} - ${
                  selectedReturnOrder?.customer?.full_name || "بدون نام"
                }`,
              }
            : null
        }
        options={orderSearchResults?.map((order) => ({
          value: order.id,
          label: `سفارش #${order.invoice_number} - ${
            order?.customer?.full_name || "بدون نام"
          }`,
        }))}
        onInputChange={(value) => setOrderId(value)}
        onChange={(selectedOption) => {
          if (selectedOption) {
            const selectedOrder = orderSearchResults?.find(
              (order) => order.id === selectedOption.value
            );
            setSelectedReturnOrder(selectedOrder);
          } else {
            setSelectedReturnOrder(null);
          }
        }}
        isClearable
        placeholder="جستجوی شماره سفارش..."
        noOptionsMessage={() => "نتیجه‌ای یافت نشد"}
        loadingMessage={() => <Loading />}
        className="react-select-container"
        classNamePrefix="react-select"
      />
    </div>
  );
};

export default OrderReturnSection;