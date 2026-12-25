export const formatNumberWithCommas = (value: string | number): string => {
  if (!value && value !== 0) return "";

  const numValue =
    typeof value === "string" ? value.replace(/\//g, "") : value.toString();

  const parts = numValue.split(".");
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, "/");

  return parts.join(".");
};

export const removeCommas = (value: string): string => {
  return value.replace(/\//g, "");
};

export const parseToNumber = (value: string | number | undefined): number => {
  if (!value && value !== 0) return 0;

  const cleanValue = typeof value === "string" ? removeCommas(value) : value;
  const parsed =
    typeof cleanValue === "string" ? parseFloat(cleanValue) : cleanValue;

  return isNaN(parsed) ? 0 : parsed;
};
