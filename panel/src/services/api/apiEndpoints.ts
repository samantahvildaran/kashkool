const BASE_URL = "/v1/admin";

export const API_ENDPOINTS = {
  LOGIN: `${BASE_URL}/login`,
  LOGOUT: `${BASE_URL}/logout`,
  REFRESH: `${BASE_URL}/refresh`,
  FORGOT_PASSWORD: `${BASE_URL}/forgot-password`,
  VERIFY_CODE: `${BASE_URL}/verify-code`,
  RESET_PASSWORD: `${BASE_URL}/reset-password`,
  RESET_PASSWORD_CONFIRM: `${BASE_URL}/reset-password-confirm`,
  AUTH_CHECK: `${BASE_URL}/auth/check`,
  ADMIN_WAREHOUSE_STOCK: `${BASE_URL}/warehouse/stock`,
  INVENTORIES_STOCK: `${BASE_URL}/inventories/stock`,
  SPOT_PRICE_GOLD_MELTED: `${BASE_URL}/spot-prices/list/gold-melted`,
  SPOT_PRICE_SILVER_MELTED: `${BASE_URL}/spot-prices/list/silver-melted`,
  SPOT_PRICE_COIN_BAR: `${BASE_URL}/spot-prices/list/coin-bar`,

  DASHBOARD: `${BASE_URL}/dashboard`,

  SPOT_PRICES: `${BASE_URL}/spot-prices`,
  MELTED_PRICES: `${BASE_URL}/spot-prices/store/melted`,
  PRE_INVOICE_ORDERS: `${BASE_URL}/orders/pre-invoice`,
  COINBAR_PRICES: `${BASE_URL}/spot-prices/store/coin-bar`,
  SILVER_PRICES: `${BASE_URL}/spot-prices/store/silver`,
  CALCULATE: `${BASE_URL}/spot-prices/calculate-price`,
  CALCULATE_PRODUCTS: `${BASE_URL}/calculate-price/product`,
  CALCULATE_ORDER: `${BASE_URL}/calculate-price/order`,
  CALCULATE_MELTED_PRICE: `${BASE_URL}/calculate-price/melted`,
  CALCULATE_MELTED_PRICE_POST: `${BASE_URL}/products/store/melted`,

  PRODUCTS: `${BASE_URL}/products`,
  PRODUCTS_SELL_MANAGE: `${BASE_URL}/products/sell-manage`,
  EMAMI_PRODUCTS: `${BASE_URL}/products/emami-coin`,
  EDIT_EMAMI: `${BASE_URL}/products/update/emami-coin`,
  SILVER_BAR_PRODUCTS: `${BASE_URL}/products/silver-bar`,
  EDIT_SILVER_BAR: `${BASE_URL}/products/update/silver-bar`,
  STOCK_ALERT: `${BASE_URL}/products/stock-alerts`,
  STOCK_ALERT_READ: `${BASE_URL}/products/stock-alerts/mark-sent`,

  CATEGORIES: `${BASE_URL}/categories`,

  DISCOUNTS: `${BASE_URL}/discounts`,
  DISCOUNTS_GLOBAL: `${BASE_URL}/discounts-global`,

  ORDERS: `${BASE_URL}/orders`,
  ORDER_MARK_AS_VIEWED: `${BASE_URL}/orders/markOrdersAsViewed`,
  ORDERS_CUSTOMER: `${BASE_URL}/orders/customer`,
  ORDERS_CANCEL: `${BASE_URL}/orders/cancel`,
  ORDERS_REPRESENTATIVE: `${BASE_URL}/orders/customer-representative`,
  ORDERS_REPRESENTATIVE_FILTER: `${BASE_URL}/orders/customer-representative-filter`,
  EMAMI_COIN_ORDERS: `${BASE_URL}/orders/emami-coin`,
  ORDERS_TODAY: `${BASE_URL}/orders/today`,
  ORDERS_WEEK: `${BASE_URL}/orders/this-week`,
  MELTED_ORDERS: `${BASE_URL}/orders/melted`,
  MELTED_BALANCED_ORDERS: `${BASE_URL}/orders/melted-balanced`,

  ORDERS_SELL: `${BASE_URL}/store/sell`,
  ORDERS_BUY: `${BASE_URL}/store/buy`,
  ORDERS_SELL_BACK: `${BASE_URL}/store/sell-back`,
  ORDERS_COMPLETE: `${BASE_URL}/store/complete`,
  AMOUNT_PAID: `${BASE_URL}/store/amount-paid`,

  CUSTOMERS: `${BASE_URL}/customers`,
  REPRESENTATIVE: `${BASE_URL}/customers-representative`,
  REPRESENTATIVES: `${BASE_URL}/customers-representative`,

  USERS: `${BASE_URL}/users`,

  ROLES: `${BASE_URL}/access-control/roles`,
  PERMISSIONS: `${BASE_URL}/permissions`,
  ROUTES: `${BASE_URL}/access-control/routes`,
  ASSIGN_ROUTE: `${BASE_URL}/access-control/assign-routes-to-role`,
  ASSIGN_ROLE: `${BASE_URL}/access-control/assign-roles-to-user`,
  CHECK_ROUTE_ACCESS: `${BASE_URL}/access-control/check-route-access`,
  CHECK_ROUTE_NOT_ACCESS: `${BASE_URL}/access-control/route-not-access`,
  GET_USER_ROUTES: `${BASE_URL}/access-control/get-user-routes`,
  GET_ROLE_ROUTES: `${BASE_URL}/access-control/roles-routes`,
  MENU_ROUTES: `${BASE_URL}/access-control/menu-routes`,

  WAGES: `${BASE_URL}/making-charge-ranges`,
  WAGES_REP: `${BASE_URL}/making-charge-ranges/representative`,
  WAGES_REPRESENTATIVE: `${BASE_URL}/making-charge-ranges/representative`,

  INVENTORIES: `${BASE_URL}/inventories`,
  INVENTORIES_UPDATE: `${BASE_URL}/inventories/update`,
  INVENTORY_INCREASE: `${BASE_URL}/inventories/increase`,
  INVENTORY_ENTRY: `${BASE_URL}/inventories/entry`,
  INVENTORY_EXIT: `${BASE_URL}/inventories/egress`,
  INVENTORY_TRANSFER_TO_WAREHOUSE: `${BASE_URL}/inventories/transfer-to-warehouse`,

  TODAY_BANK: `${BASE_URL}/banks/today`,
  FILTER_BANK: `${BASE_URL}/banks/filter`,

  GENERAL_SETTING: `${BASE_URL}/settings/general`,
  GENERAL_SETTING_SHOW: `${BASE_URL}/setting/general`,
  INVOICE_SETTINGS: `${BASE_URL}/settings/invoice/show`,
  INVOICE_SETTINGS_UPDATE: `${BASE_URL}/settings/invoice`,
  SPOT_PRICE_SETTINGS: `${BASE_URL}/settings/spot-price`,

  SLIDERS: `${BASE_URL}/sliders`,

  WAREHOUSE: `${BASE_URL}/warehouse?sort=desc`,
  WAREHOUSE_INCREASE_STOCK: `${BASE_URL}/warehouse/increase-stock`,
  WAREHOUSE_TRANSFER_TO_INVENTORY: `${BASE_URL}/warehouse/transfer-to-inventory`,
  WAREHOUSE_TRANSFERS: `${BASE_URL}/warehouse/transfers`,
  WAREHOUSE_STOCK: `${BASE_URL}/warehouse/stock`,
  WAREHOUSE_ADJUST_STOCK: `${BASE_URL}/warehouse/adjustStock`,

  CAMPAIGNS: `${BASE_URL}/campaigns`,
  CLUB_CUSTOMERS: `${BASE_URL}/campaigns/customers-list`,
  SEND_MESSAGE: `${BASE_URL}/campaigns/send-message`,
  ALL_CUSTOMERS: `${BASE_URL}/customers/all`,
  SMS_SYSTEM: `${BASE_URL}/campaigns/sms-system`,

  USER_COIN_PRICE: `${BASE_URL}/product-prices?is_latest_per_product=true`,
  REPRESENTATIVE_COIN_PRICE: `${BASE_URL}/product-prices/representative?is_latest_per_product=true`,
  USER_SILVER_BAR_PRICE: `${BASE_URL}/product-prices/silver-bar?is_latest_per_product=true`,
  REPRESENTATIVE_SILVER_BAR_PRICE: `${BASE_URL}/product-prices/silver-bar-representative?is_latest_per_product=true`,
  CALCULATE_ADMIN_PRODUCT_PRICE: `${BASE_URL}/product-prices/calculate`,

  STREAM_GOLD_PRICE: `${BASE_URL}/gold-prices-stream`,

  SUBSCRIPTION: `${BASE_URL}/subscription`,

  TYPES: `${BASE_URL}/types`,
  BIDASKSPREAD: `${BASE_URL}/bid-ask-spread`,
  SMS_SETTINGS: `${BASE_URL}/sms`,

  GOLD_TRANSFERS: `${BASE_URL}/gold-transfers`,
  GOLD_TRANSFER_SHOW: `${BASE_URL}/gold-transfers/show`,
} as const;
