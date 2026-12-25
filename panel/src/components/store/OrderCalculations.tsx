import React from "react";
import { CalculateResponse } from "../../utils/types/common.types";
import Loading from "../ui/elements/Loading";

interface OrderCalculationsProps {
  isCalculating: boolean;
  calculatedData: CalculateResponse | undefined;
  cartLength: number;
  type: string;
}

const OrderCalculations: React.FC<OrderCalculationsProps> = ({
  isCalculating,
  calculatedData,
  cartLength,
  type,
}) => {
  if (isCalculating) {
    return <Loading />;
  }

  if (cartLength === 0) {
    return null;
  }

  return (
    <div className="space-y-2 text-sm">
      <div className="flex justify-between">
        <span>مالیات:</span>
        <span>
          {calculatedData ? Math.trunc(Number(calculatedData?.tax))?.toLocaleString().replaceAll(",", "/") : 0}{" "}
          ریال
        </span>
      </div>
      {type === "sell" && (
        <div className="flex justify-between">
          <span>مبلغ تخفیف:</span>
          <span className="text-green-600">
            {calculatedData && calculatedData?.discount?.discount_amount
              ? Math.trunc(Number(
                calculatedData?.discount?.discount_amount
              ))?.toLocaleString().replaceAll(",", "/")
              : 0}{" "}
            ریال
          </span>
        </div>
      )}

      <div className="flex justify-between font-bold border-t border-gray-200 pt-2 mt-2">
        <span>جمع کل:</span>
        <span>
          {calculatedData
            ? Math.trunc(Number(calculatedData?.total_price || 0))?.toLocaleString().replaceAll(",", "/")
            : 0}{" "}
          ریال
        </span>
      </div>
    </div>
  );
};

export default OrderCalculations;
