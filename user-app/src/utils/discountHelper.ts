interface GlobalDiscount {
  id: number;
  name: string;
  discount_value: string;
  discount_type: {
    id: number;
    name: string;
    category: string;
    slug: string;
    created_at: string | null;
    updated_at: string | null;
  };
}

export const isPercentageDiscount = (discount?: GlobalDiscount): boolean => {
  return discount?.discount_type?.slug === "discount_type_percentage";
};

export const isFixedDiscount = (discount?: GlobalDiscount): boolean => {
  return discount?.discount_type?.slug === "discount_type_fixed";
};

export const calculateDiscountedPrice = (
  price: number,
  discount?: GlobalDiscount
): number => {
  if (!discount || !discount.discount_value) return price;

  const discountValue = parseFloat(discount.discount_value);

  if (isPercentageDiscount(discount)) {
    return Math.floor(price * (1 - discountValue / 100));
  } else if (isFixedDiscount(discount)) {
    return Math.max(0, Math.floor(price - discountValue));
  }

  return price;
};

export const formatDiscountText = (discount?: GlobalDiscount): string => {
  if (!discount || !discount.discount_value) return "";

  const discountValue = parseFloat(discount.discount_value);

  if (isPercentageDiscount(discount)) {
    return `${discountValue}٪ تخفیف`;
  } else if (isFixedDiscount(discount)) {
    return `${discountValue.toLocaleString().replaceAll(",", "/")} ریال تخفیف`;
  }

  return "";
};
