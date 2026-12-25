export const formatPrice = (value: string | number): string => {
  const num =
    typeof value === "string" ? value.replace(/,/g, "") : value.toString();
  return num.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
};

export const formatNumber = (num: number | string) => {
  if (num === null || num === undefined || num === '') return '';
  const numericValue = String(num).replace(/[^0-9]/g, '');
  return numericValue.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
};

export const parseNumber = (num: number | string) => {
  if (num === null || num === undefined || num === '') return '';
  return String(num).replace(/,/g, '');
};

export const getLastWeekDates = () => {
  const today = new Date();
  const lastWeek = new Date();
  lastWeek.setDate(today.getDate() - 7);

  const formatDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  return {
    fromDate: formatJalaliDate(lastWeek, {includeDate: true}),
    toDate: formatJalaliDate(today, {includeDate: true}),
  };
};

export const getCookie = (name: string): string | null => {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(";").shift() || null;
  return null;
};

export const deleteCookie = (name: string) => {
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
};
