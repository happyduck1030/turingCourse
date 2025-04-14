import { create } from "zustand";

const useInfoStore = create((set) => ({
  classData: { tableData: [], columns: [] },
  courseData: { tableData: [], columns: [] },
  roomData: { tableData: [], columns: [] },

  setClassData: (data) => set({ classData: data }),
  setCourseData: (data) => set({ courseData: data }),
  setRoomData: (data) => set({ roomData: data }),
}));

export default useInfoStore;
