import type { Product } from "@/services/dtos/products.dto";

export type PriceListItemProp = {
  itemTitle: "سکه پارسیان شاپرک" | "سکه بانکی" | "شمش";
};

export type PriceListHeaderProp = {
  headerTitle: "سکه پارسیان شاپرک" | "سکه بانکی" | "شمش";
};

export type ImageWithPlaceholderProps = {
  placeHolderURL?: string;
  resultImageURL: string;
  placeHolderClass?: string;
  resultImageClass?: string;
};

export type DataLoadingErrorProp = {
  errorMessage: string;
  refetchFunc: () => void;
};

export type ProductListContainerProp = {
  productName: "سکه پارسیان شاپرک" | "سکه بانکی" | "شمش";
};

export type ProductProp = {
  productData: Product;
};

export type ErrorBoundaryProps = {
  errorMessage?: string;
  redirectPath?: string;
  title?: string;
};
