import { themeStorageKey } from "../config/theme";
import type { CommerceSnapshot } from "./contracts";
export const empty: CommerceSnapshot = {
  cart: [],
  favorite: [],
  orders: [],
  phone: "",
};
export const storageKey = themeStorageKey("poodvin-demo-v1");
