import { create } from "zustand";
import { persist } from "zustand/middleware";
// token管理
const useUserStore = create(
  persist(
    (set) => ({
      token: null,
      userInfo: null,
      setToken: (token) => set({ token }),
      setUserInfo: (userInfo) => set({ userInfo }),
      logout: () => set({ token: null, userInfo: null }),
    }),
    {
      name: "user-storage",
    }
  )
);

export default useUserStore;
