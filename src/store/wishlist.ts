import { create } from "zustand";
import Cookies from "js-cookie";

interface WishlistStore {
  items: string[]; // danh sách productId
  setItems: (ids: string[]) => void;
  toggle: (id: string) => void;
}

export const useWishlist = create<WishlistStore>((set) => ({
  items: [],
  setItems: (ids) => set({ items: ids }),
  toggle: (id) =>
    set((state) => {
      const exists = state.items.includes(id);
      return {
        items: exists
          ? state.items.filter((x) => x !== id)
          : [...state.items, id],
      };
    }),
}));
