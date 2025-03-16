import { create } from "zustand";
import { persist } from "zustand/middleware";

const useScheduleStore = create(
  persist(
    (set) => ({
      taskData: { tableData: [], columns: [] },
      setTaskData: (data) => set({ taskData: data }),
    }),
    {
      name: "sche-storage",
    }
  )
);
export default useScheduleStore;
