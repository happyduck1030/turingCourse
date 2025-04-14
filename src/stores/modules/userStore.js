import { create } from "zustand";
import { persist } from "zustand/middleware";
import { logoutAPI as adminLogoutAPI } from "../../apis/user";

import { stuLoginAPI, teaLogoutAPI } from "../../apis/role";

const useUserStore = create(
  persist(
    (set, get) => ({
      token: null,
      userInfo: null,
      role: null,
      setToken: (token) => {
        set({ token });
        console.log('当前token:', token);
      },
      setUserInfo: (userInfo) => set({ userInfo }),
      setRole: (role) => set({ role }),
      logout: async (role) => {
        console.log(role);
        try {
          let res;
          switch (role) {
            case "admin":
              res = await adminLogoutAPI();
              break;
            case "teacher":
              res = await teaLogoutAPI();
              break;
            case "student":
              res = await stuLoginAPI();
              break;
          }

          console.log("登出接口返回信息:", res);
          if (res.code !== 200) {
            throw new Error(res.message || "登出失败");
          }

          console.log("登出前的状态:", {
            token: useUserStore.getState().token,
            userInfo: useUserStore.getState().userInfo,
            role: useUserStore.getState().role,
          });

          set({ token: null, userInfo: null, role: null });

          console.log("登出后的状态:", {
            token: useUserStore.getState().token,
            userInfo: useUserStore.getState().userInfo,
            role: useUserStore.getState().role,
          });

          return Promise.resolve();
        } catch (error) {
          console.error("登出接口错误:", error);
          return Promise.reject(error);
        }
      },
    }),
    { 
      name: "user-storage",
      onRehydrateStorage: () => (state) => {
        // 在状态恢复后打印token
        console.log('页面加载时的token:', state?.token);
      }
    }
  )
);

export default useUserStore;
