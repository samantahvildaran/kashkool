import React from "react";
import { NumericFormat } from "react-number-format";
import { RedTrashIcon } from "../ui/icons";
import { CartItem } from "../../utils/types/common.types";

interface CartItemListProps {
  cart: CartItem[];
  onRemove: (uniqueId: string | number) => void;
  onUpdateQuantity: (
    uniqueId: string | number,
    quantity: number,
    additionalProps?: Partial<CartItem>
  ) => void;
  type: string;
  calculatedItems?: Array<{
    product_id: number;
    price: number;
    quantity: number;
    making_charge?: number;
    making_charge_range_id?: number | null;
  }>;
}

const CartItemList: React.FC<CartItemListProps> = ({
  cart,
  onRemove,
  onUpdateQuantity,
  type,
  calculatedItems,
}) => {
  if (cart.length === 0) {
    return <p className="text-gray-500 text-sm">سبد خرید شما خالی است</p>;
  }

  const getCalculatedPrice = (productId: number) => {
    const calculatedItem = calculatedItems?.find(
      (item) => item.product_id === productId
    );
    return calculatedItem?.price || 0;
  };

  return (
    <ul className="space-y-3">
      {cart.map((item) => (
        <li
          key={item.uniqueId}
          className="flex flex-col justify-between items-start rounded-lg border border-gray-200 p-2"
        >
          <div className="overflow-auto flex justify-between items-center mb-2 gap-1">
            <div className="flex items-center gap-2">
              <img
                className={`${item?.pictures[0]?.link ? "w-8 h-8" : "w-8 h-6"
                  } rounded-lg`}
                src={item?.pictures[0]?.link}
                onError={(e) => e.currentTarget.src = "/images/default-image.png"}
                alt={item.name}
              />
              <div>
                <p className="font-medium text-sm">{item.name}</p>
                <p className="text-sm text-gray-600">
                  {type === "buy"
                    ? Math.trunc(getCalculatedPrice(item.id)).toLocaleString().replaceAll(",", "/")
                    : Math.trunc(Number(item.calculated_price || 0)).toLocaleString().replaceAll(",", "/")}{" "}
                  ریال
                </p>
              </div>
            </div>
            {item?.category?.type?.slug &&
              item?.category?.type?.slug == "category_type_melted" ? (
              <button onClick={() => onRemove(item.uniqueId)} className="">
                <RedTrashIcon />
              </button>
            ) : type === "buy" ? (
              <div className="flex items-center gap-1">
                {/* <button
                  onClick={() =>
                    onUpdateQuantity(item.uniqueId, item.quantity + 1)
                  }
                  className={`w-6 h-6 flex items-center justify-center bg-gray-200 rounded-full ${
                    type === "buy" ? "opacity-50 cursor-not-allowed" : ""
                  }`}
                  disabled={type === "buy"}
                >
                  +
                </button> */}
                {/* <span className="text-center">{item.quantity}</span>
                <button
                  onClick={() =>
                    onUpdateQuantity(item.uniqueId, item.quantity - 1)
                  }
                  className="w-6 h-6 flex items-center justify-center bg-gray-200 rounded-full"
                >
                  -
                </button> */}
                <button onClick={() => onRemove(item.uniqueId)} className="">
                  <RedTrashIcon />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => {
                    onUpdateQuantity(item.uniqueId, item.quantity + 1)
                  }
                  }
                  className={`w-6 h-6 flex items-center justify-center bg-gray-200 rounded-full ${type === "buy" ? "opacity-50 cursor-not-allowed" : ""
                    }`}
                  disabled={type === "buy"}
                >
                  +
                </button>
                <span className="text-center">{item.quantity}</span>
                <button
                  onClick={() =>
                    onUpdateQuantity(item.uniqueId, item.quantity - 1)
                  }
                  className="w-6 h-6 flex items-center justify-center bg-gray-200 rounded-full"
                >
                  -
                </button>
                <button onClick={() => onRemove(item.uniqueId)} className="">
                  <RedTrashIcon />
                </button>
              </div>
            )}
          </div>

          {type === "buy" && !(item.category.formula.slug === 'formula_type_melted') && (
            <div className="w-full mt-2 border-t border-gray-100 pt-2">
              <p className="font-medium text-gray-700 mb-2 text-sm">
                وضعیت اجرت:
              </p>
              <div className="flex gap-4 mb-2 text-xs">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name={`makingCharge-${item.uniqueId}`}
                    checked={
                      !item.has_making_charge_range ||
                      item.has_making_charge_range === "false"
                    }
                    onChange={() =>
                      onUpdateQuantity(item.uniqueId, item.quantity, {
                        has_making_charge_range: "false",
                        making_charge_range: 0,
                      })
                    }
                  />
                  بدون اجرت
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name={`makingCharge-${item.uniqueId}`}
                    checked={
                      item.has_making_charge_range === "true" &&
                      item.making_charge_range === undefined
                    }
                    onChange={() =>
                      onUpdateQuantity(item.uniqueId, item.quantity, {
                        has_making_charge_range: "true",
                        making_charge_range: undefined,
                      })
                    }
                  />
                  اجرت دارد
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name={`makingCharge-${item.uniqueId}`}
                    checked={
                      item.has_making_charge_range === "true" &&
                      item.making_charge_range !== undefined
                    }
                    onChange={() =>
                      onUpdateQuantity(item.uniqueId, item.quantity, {
                        has_making_charge_range: "true",
                        making_charge_range: item.making_charge_range || 0,
                      })
                    }
                  />
                  اجرت توافقی
                </label>
              </div>

              {item.has_making_charge_range === "true" &&
                item.making_charge_range !== undefined && (
                  <div className="mt-2">
                    <NumericFormat
                      value={item.making_charge_range || ""}
                      onChange={(e) => {
                        const value = e.target.value.replace(/,/g, "");
                        onUpdateQuantity(item.uniqueId, item.quantity, {
                          making_charge_range: Number(value) || undefined,
                        });
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm"
                      thousandSeparator="/"
                      placeholder="مبلغ اجرت توافقی"
                      type="text"
                    />
                  </div>
                )}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
};

export default CartItemList;
