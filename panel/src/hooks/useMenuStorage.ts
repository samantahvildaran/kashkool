import useLocalStorage from "./useLocalStorage";
import { IMenuItem } from "../utils/types/common.types";

export const useMenuStorage = () => {
  const [menuItems, setMenuItems] = useLocalStorage<IMenuItem[] | null>(
    "menu-items",
    null
  );

  const clearMenuData = () => {
    setMenuItems(null);
  };

  return { menuItems, setMenuItems, clearMenuData };
};
