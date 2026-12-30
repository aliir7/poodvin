import type { CommerceSnapshot } from "./contracts";
export const empty: CommerceSnapshot = {
  cart: [],
  favorite: [],
  orders: [],
  phone: "",
};
export const storageKey = "poodvin-demo-v1";
