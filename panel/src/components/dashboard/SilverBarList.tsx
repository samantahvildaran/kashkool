// @ts-nocheck
import {useEffect, useState, useRef, useCallback} from "react";
import {NumericFormat} from "react-number-format";
import {useSilverBarListPriceQuery} from "../../services/query/silverBarListPrice";
import {SilverBarListProp} from "../../utils/component-props.types";
import Loading from "../ui/elements/Loading";
import axiosInstance from "../../services/api/axiosConfig";
import {API_ENDPOINTS} from "../../services/api/apiEndpoints";
import {toast} from "react-toastify";
import {useQueryClient, QueryObserverResult} from "@tanstack/react-query";
import formatJalaliDate from "../../utils/formatData";

interface PriceItem {
    product_id: string;
    product: { name: string };
    buy_price: number | null;
    sell_price: number | null;
    buy_profit: number | null;
    sell_profit: number | null;
    final_buy_price: number | null;
    final_sell_price: number | null;
}

const SilverBarList = ({activeItem = 1}: SilverBarListProp) => {
    const [prices, setPrices] = useState<PriceItem[]>([]);
    const [isLoadingSubmitPrice, setIsLoadingSubmitPrice] = useState<{
        [key: string]: boolean;
    }>({});
    const [isCalculatingRow, setIsCalculatingRow] = useState<{
        [key: string]: boolean;
    }>({});

    const queryClient = useQueryClient();

    const {
        isLoading,
        isError,
        data: silverBarListData,
    } = useSilverBarListPriceQuery(activeItem === 1 ? "user" : "representative");

    const manuallyEditedFields = useRef<{ [key: string]: boolean }>({});
    const debounceTimers = useRef<{ [key: string]: NodeJS.Timeout }>({});
    const pricesRef = useRef<PriceItem[]>(prices);

    const cleanAndParseFloat = useCallback((value: any): number | null => {
        if (value === undefined || value === null || String(value).trim() === "") {
            return null;
        }
        const cleanedValue = String(value).replace(/,/g, "");
        const parsedValue = parseFloat(cleanedValue);
        return isNaN(parsedValue) ? null : parsedValue;
    }, []);

    const areRequiredFieldsFilled = useCallback((item: PriceItem) => {
        return (
            item.buy_price && item.buy_profit && item.sell_price && item.sell_profit
        );
    }, []);

    const calculateDerivedValuesViaApi = useCallback(
        async (index: number) => {
            const priceItem = pricesRef.current[index];
            if (!priceItem || !priceItem.product_id) return;

            if (!areRequiredFieldsFilled(priceItem)) {
                return;
            }

            if (
                manuallyEditedFields.current[`${index}.final_buy_price`] ||
                manuallyEditedFields.current[`${index}.final_sell_price`]
            ) {
                return;
            }

            setIsCalculatingRow((prev) => ({
                ...prev,
                [priceItem.product_id]: true,
            }));

            try {
                const payload = {
                    prices: [
                        {
                            buy_price: cleanAndParseFloat(priceItem.buy_price),
                            sell_price: cleanAndParseFloat(priceItem.sell_price),
                            buy_profit: cleanAndParseFloat(priceItem.buy_profit),
                            sell_profit: cleanAndParseFloat(priceItem.sell_profit),
                            product_id: priceItem.product_id,
                        },
                    ],
                };

                const response = await axiosInstance.post(
                    API_ENDPOINTS.CALCULATE_ADMIN_PRODUCT_PRICE,
                    payload
                );

                const {final_sell_price, final_buy_price} = response.data.data;

                setPrices((prevPrices) => {
                    const newPrices = [...prevPrices];
                    if (!manuallyEditedFields.current[`${index}.final_buy_price`]) {
                        newPrices[index] = {
                            ...newPrices[index],
                            final_buy_price: cleanAndParseFloat(final_buy_price),
                        };
                    }
                    if (!manuallyEditedFields.current[`${index}.final_sell_price`]) {
                        newPrices[index] = {
                            ...newPrices[index],
                            final_sell_price: cleanAndParseFloat(final_sell_price),
                        };
                    }
                    return newPrices;
                });
            } finally {
                setIsCalculatingRow((prev) => ({
                    ...prev,
                    [priceItem.product_id]: false,
                }));
            }
        },
        [cleanAndParseFloat, areRequiredFieldsFilled]
    );

    const handleFieldChange = useCallback(
        (index: number, fieldName: keyof PriceItem, value: any) => {
            setPrices((prevPrices) => {
                const newPrices = [...prevPrices];
                newPrices[index] = {...newPrices[index], [fieldName]: value};
                pricesRef.current = newPrices;
                return newPrices;
            });

            if (fieldName === "final_buy_price" || fieldName === "final_sell_price") {
                manuallyEditedFields.current = {
                    ...manuallyEditedFields.current,
                    [`${index}.${fieldName}`]: true,
                };
            } else {
                delete manuallyEditedFields.current[`${index}.final_buy_price`];
                delete manuallyEditedFields.current[`${index}.final_sell_price`];

                if (debounceTimers.current[`${index}`]) {
                    clearTimeout(debounceTimers.current[`${index}`]);
                }
                debounceTimers.current[`${index}`] = setTimeout(() => {
                    calculateDerivedValuesViaApi(index);
                }, 1000);
            }
        },
        [calculateDerivedValuesViaApi]
    );

    useEffect(() => {
        if (silverBarListData?.data) {
            const initialPrices = silverBarListData.data.map((item: any) => ({
                ...item,
                buy_price: cleanAndParseFloat(item.buy_price),
                sell_price: cleanAndParseFloat(item.sell_price),
                buy_profit: cleanAndParseFloat(item.buy_profit),
                sell_profit: cleanAndParseFloat(item.sell_profit),
                final_buy_price: cleanAndParseFloat(item.final_buy_price),
                final_sell_price: cleanAndParseFloat(item.final_sell_price),
            }));
            setPrices(initialPrices);
            pricesRef.current = initialPrices;
            manuallyEditedFields.current = {};
            setIsLoadingSubmitPrice({});
            setIsCalculatingRow({});
        }
    }, [silverBarListData, cleanAndParseFloat]);

    const onSubmitSingle = async (index: number) => {
        const silverBar = prices[index];
        if (!silverBar || !silverBar.product_id) return;

        if (!areRequiredFieldsFilled(silverBar)) {
            toast.error(
                "لطفاً فیلدهای قیمت خرید، سود خرید، قیمت فروش و سود فروش را پر کنید."
            );
            return;
        }

        try {
            setIsLoadingSubmitPrice((prev) => ({...prev, [silverBar.product_id]: true}));
            const payload = {
                prices: [
                    {
                        product_id: silverBar.product_id,
                        buy_price: cleanAndParseFloat(silverBar.buy_price),
                        sell_price: cleanAndParseFloat(silverBar.sell_price),
                        buy_profit: cleanAndParseFloat(silverBar.buy_profit),
                        sell_profit: cleanAndParseFloat(silverBar.sell_profit),
                        final_buy_price: cleanAndParseFloat(silverBar.final_buy_price),
                        final_sell_price: cleanAndParseFloat(silverBar.final_sell_price),
                    },
                ],
            };
            await axiosInstance.post(
                activeItem === 1
                    ? API_ENDPOINTS.USER_SILVER_BAR_PRICE
                    : API_ENDPOINTS.REPRESENTATIVE_SILVER_BAR_PRICE,
                payload
            );
            toast.success("قیمت با موفقیت بروز شد.");

            const refetchResults: QueryObserverResult[] =
                await queryClient.refetchQueries({
                    queryKey: [
                        "silver-bar-price",
                        activeItem === 1 ? "user" : "representative",
                    ],
                    exact: true,
                });

            let refetchedQueryData = null;
            if (Array.isArray(refetchResults)) {
                const foundResult = refetchResults.find(
                    (result) =>
                        result.queryKey[0] === "silver-bar-price" &&
                        result.queryKey[1] ===
                        (activeItem === 1 ? "user" : "representative")
                );
                refetchedQueryData = foundResult?.data;
            }

            if (refetchedQueryData && Array.isArray(refetchedQueryData.data)) {
                const updatedInitialPrices = refetchedQueryData.data.map(
                    (item: any) => ({
                        ...item,
                        buy_price: cleanAndParseFloat(item.buy_price),
                        sell_price: cleanAndParseFloat(item.sell_price),
                        buy_profit: cleanAndParseFloat(item.buy_profit),
                        sell_profit: cleanAndParseFloat(item.sell_profit),
                        final_buy_price: cleanAndParseFloat(item.final_buy_price),
                        final_sell_price: cleanAndParseFloat(item.final_sell_price),
                    })
                );
                setPrices(updatedInitialPrices);
                pricesRef.current = updatedInitialPrices;
                manuallyEditedFields.current = {};
            }
        } finally {
            if (silverBar && silverBar.product_id) {
                setIsLoadingSubmitPrice((prev) => ({
                    ...prev,
                    [silverBar.product_id]: false,
                }));
            }
        }
    };

    return (
        <form>
            <div className="overflow-x-auto hide-scrollbar p-2 pb-0">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                    <tr>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            نوع شمش نقره
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            قیمت خرید
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            سود خرید
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            قیمت فروش
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            سود فروش
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            مبلغ نهایی خرید
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            مبلغ نهایی فروش
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider operations-column">
                            عملیات
                        </th>
                    </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                    {isLoading && (
                        <tr>
                            <td colSpan={8}>
                                <Loading/>
                            </td>
                        </tr>
                    )}

                    {!isLoading &&
                        Array.isArray(silverBarListData?.data) &&
                        prices.length === 0 && (
                            <tr>
                                <td colSpan={8} className="text-center py-4">
                                    داده‌ای برای نمایش وجود ندارد.
                                </td>
                            </tr>
                        )}

                    {!isLoading && Array.isArray(silverBarListData?.data) && prices
                        ? prices.map((silverBar: PriceItem, index: number) => (
                            <tr
                                key={silverBar.product_id || index}
                                className="hover:bg-gray-50"
                            >
                                <td className="flex flex-col gap-y-2 px-3 py-2 whitespace-nowrap text-sm font-medium text-gray-900">
                                    {silverBar?.product?.name}
                                    <span className="text-xs text-gray-400">
                        آخرین تغییر{" "}
                                        : {formatJalaliDate(silverBar.updated_at, {
                                        includeDate: true,
                                    }) || "-"}
                      </span>
                                </td>

                                <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-500">
                                    <NumericFormat
                                        value={silverBar.buy_price ?? ""}
                                        thousandSeparator="/"
                                        placeholder="قیمت خرید"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                        type="text"
                                        onValueChange={(values) =>
                                            handleFieldChange(
                                                index,
                                                "buy_price",
                                                values.floatValue ?? null
                                            )
                                        }
                                        readOnly={
                                            isLoadingSubmitPrice[silverBar.product_id] ||
                                            isCalculatingRow[silverBar.product_id]
                                        }
                                    />
                                </td>

                                <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-500">
                                    <NumericFormat
                                        value={silverBar.buy_profit ?? ""}
                                        thousandSeparator="/"
                                        placeholder="سود خرید"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                        type="text"
                                        onValueChange={(values) =>
                                            handleFieldChange(
                                                index,
                                                "buy_profit",
                                                values.floatValue ?? null
                                            )
                                        }
                                        readOnly={
                                            isLoadingSubmitPrice[silverBar.product_id] ||
                                            isCalculatingRow[silverBar.product_id]
                                        }
                                    />
                                </td>

                                <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-500">
                                    <NumericFormat
                                        value={silverBar.sell_price ?? ""}
                                        thousandSeparator="/"
                                        placeholder="قیمت فروش"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                        type="text"
                                        onValueChange={(values) =>
                                            handleFieldChange(
                                                index,
                                                "sell_price",
                                                values.floatValue ?? null
                                            )
                                        }
                                        readOnly={
                                            isLoadingSubmitPrice[silverBar.product_id] ||
                                            isCalculatingRow[silverBar.product_id]
                                        }
                                    />
                                </td>

                                <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-500">
                                    <NumericFormat
                                        value={silverBar.sell_profit ?? ""}
                                        thousandSeparator="/"
                                        placeholder="سود فروش"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                        type="text"
                                        onValueChange={(values) =>
                                            handleFieldChange(
                                                index,
                                                "sell_profit",
                                                values.floatValue ?? null
                                            )
                                        }
                                        readOnly={
                                            isLoadingSubmitPrice[silverBar.product_id] ||
                                            isCalculatingRow[silverBar.product_id]
                                        }
                                    />
                                </td>

                                <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-500">
                                    <NumericFormat
                                        value={silverBar.final_buy_price ?? ""}
                                        thousandSeparator="/"
                                        placeholder="مبلغ نهایی خرید"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                        type="text"
                                        onValueChange={(values) =>
                                            handleFieldChange(
                                                index,
                                                "final_buy_price",
                                                values.floatValue ?? null
                                            )
                                        }
                                        readOnly={
                                            (isCalculatingRow[silverBar.product_id] &&
                                                !manuallyEditedFields.current[
                                                    `${index}.final_buy_price`
                                                    ]) ||
                                            isLoadingSubmitPrice[silverBar.product_id]
                                        }
                                    />
                                </td>

                                <td className="px-3 py-2 whitespace-nowrap text-sm text-gray-500">
                                    <NumericFormat
                                        value={silverBar.final_sell_price ?? ""}
                                        thousandSeparator="/"
                                        placeholder="مبلغ نهایی فروش"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                                        type="text"
                                        onValueChange={(values) =>
                                            handleFieldChange(
                                                index,
                                                "final_sell_price",
                                                values.floatValue ?? null
                                            )
                                        }
                                        readOnly={
                                            (isCalculatingRow[silverBar.product_id] &&
                                                !manuallyEditedFields.current[
                                                    `${index}.final_sell_price`
                                                    ]) ||
                                            isLoadingSubmitPrice[silverBar.product_id]
                                        }
                                    />
                                </td>
                                <td className="operations-column px-3 py-2 whitespace-nowrap text-sm text-gray-500">
                                    <button
                                        type="button"
                                        onClick={() => onSubmitSingle(index)}
                                        readOnly={
                                            isLoadingSubmitPrice[silverBar.product_id] ||
                                            isCalculatingRow[silverBar.product_id]
                                        }
                                        className={`text-white flex items-center justify-center px-2 h-8 rounded-lg max-md:rounded-md bg-[#a27a25] text-xs
                                         ${
                                            isLoadingSubmitPrice[
                                                silverBar.product_id
                                                ] ||
                                            isCalculatingRow[silverBar.product_id]
                                                ? "opacity-60 cursor-not-allowed"
                                                : ""
                                        }`}
                                    >
                                        {isLoadingSubmitPrice[silverBar.product_id]
                                            ? "در حال ارسال..."
                                            : "ثبت تغییرات"}
                                    </button>
                                </td>
                            </tr>
                        ))
                        : isError && (
                        <tr>
                            <td colSpan={8} className="text-center text-red-500 py-4">
                                خطا در دریافت اطلاعات
                            </td>
                        </tr>
                    )}
                    </tbody>
                </table>
            </div>
        </form>
    );
};

export default SilverBarList;
