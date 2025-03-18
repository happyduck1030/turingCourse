import { create } from "zustand";
import { persist } from "zustand/middleware";

const useScheduleStore = create(
  persist(
    (set) => ({
      taskData: { tableData: [], x: [] },
      setTaskData: (data) =>
        set((state) => ({
          taskData: {
            ...state.taskData,
            ...data,
          },
        })),
    }),
    {
      name: "sche-storage",
    }
  )
);
export default useScheduleStore;
