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
        // 规范化token：仅保留非空、非"null"或"undefined"的字符串，否则置为null
        const sanitized = (token && typeof token === 'string' && token !== 'null' && token !== 'undefined' && token.trim() !== '') ? token.trim() : null;
        set({ token: sanitized });
        console.log("当前token:", sanitized);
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
        // 在状态恢复后打印token并清理无效token字符串
        const token = state?.token;
        console.log("页面加载时的token:", token);
        if (token && typeof token === 'string') {
          const t = token.trim();
          if (t === 'null' || t === 'undefined' || t === '') {
            // 使用setToken清理并触发持久化更新
            useUserStore.getState().setToken(null);
            console.log("已清理无效token字符串");
          }
        }
      },
    }
  )
);

// 模块加载时，主动清理可能已持久化为字符串的无效token（例如"null"）
try {
  const raw = localStorage.getItem('user-storage');
  if (raw) {
    const parsed = JSON.parse(raw);
    // persist 存储结构为 { state: { token: ... } }
    const persistedToken = parsed?.state?.token;
    if (persistedToken && typeof persistedToken === 'string') {
      const t = persistedToken.trim();
      if (t === 'null' || t === 'undefined' || t === '') {
        parsed.state.token = null;
        localStorage.setItem('user-storage', JSON.stringify(parsed));
        console.log('已在本地存储清理无效token字符串');
        // 同步到zustand状态
        useUserStore.getState().setToken(null);
      }
    }
  }
} catch (err) {
  console.error('清理本地存储token失败:', err);
}

export default useUserStore;
