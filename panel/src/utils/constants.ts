export const API_BASE_URL = "https://api.kashkolgold.com/api";

export enum DASHBOARD_CHART_NAME {
  MELTED_BUY = "melted_buy",
  MELTED_SELL = "melted_sell",
  COIN_AND_BAR_BUY = "coin_and_bar_buy",
  COIN_AND_BAR_SELL = "coin_and_bar_sell"
}
export const buyItems = [
  { name: "سكه", value: 200 },
  { name: "سكه بانکی", value: 30 },
  { name: "شمش", value: 300 },
  { name: "آبشده", value: 80 },
];

export const sellItems = [
  { name: "سكه", value: 200 },
  { name: "سكه بانکی", value: 30 },
  { name: "شمش", value: 300 },
  { name: "آبشده", value: 200 },
];