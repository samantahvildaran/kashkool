import jalaali from "jalaali-js";

export const formatPrice = (value: string | number): string => {
  return Number(value).toLocaleString().replaceAll(",", "/");
};

export const getLastWeekDates = () => {
  const today = new Date();
  const lastWeek = new Date();
  lastWeek.setDate(today.getDate() - 7);

  const formatDate = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  return {
    fromDate: formatDate(lastWeek),
    toDate: formatDate(today),
  };
};

export const convertGregorianToJalali = (dateString: string): string | void => {
  const date = new Date(dateString);

  if (isNaN(date.getTime())) return;

  const jalaaliDate = jalaali.toJalaali(
    date.getFullYear(),
    date.getMonth() + 1,
    date.getDate()
  );

  const month = String(jalaaliDate.jm).padStart(2, "0");
  const day = String(jalaaliDate.jd).padStart(2, "0");

  const formattedDate = `${jalaaliDate.jy}/${month}/${day}`;

  return formattedDate;
};
