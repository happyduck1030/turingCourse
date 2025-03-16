import { create } from "zustand";
import { persist } from "zustand/middleware";

const useInfoStore = create(
  persist(
    (set) => ({
      classData: { tableData: [], columns: [] },
      courseData: { tableData: [], columns: [] },
      roomData: { tableData: [], columns: [] },

      setClassData: (data) => set({ classData: data }),
      setCourseData: (data) => set({ courseData: data }),
      setRoomData: (data) => set({ roomData: data }),
    }),
    {
      name: "info-storage",
    }
  )
);
export default useInfoStore;
