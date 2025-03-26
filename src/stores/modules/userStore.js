import { create } from "zustand";
import { persist } from "zustand/middleware";
import { logoutAPI } from "../../apis/user";
// token管理
const useUserStore = create(
  persist(
    (set) => ({
      token: null,
      userInfo: null,
      setToken: (token) => set({ token }),
      setUserInfo: (userInfo) => set({ userInfo }),
      logout: async () => {
        try {
          const res = await logoutAPI();
          console.log("登出接口返回信息:", res);
          //
          console.log("登出前的状态:", {
            token: useUserStore.getState().token,
            userInfo: useUserStore.getState().userInfo,
          });
          //
          set({ token: null, userInfo: null });
          //
          console.log("登出后的状态:", {
            token: useUserStore.getState().token,
            userInfo: useUserStore.getState().userInfo,
          });
          //
          return Promise.resolve();
        } catch (error) {
          console.error("登出接口错误:", error);
          return Promise.reject(error);
        }
      },
    }),
    {
      name: "user-storage",
    }
  )
);

export default useUserStore;
