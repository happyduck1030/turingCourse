import { createBrowserRouter } from "react-router-dom";
import Login from "@/pages/Login/index";
import Register from "@/pages/register/index";
import Switching from "@/pages/Switching/index";
import Result from "@/pages/Result/index";
import Scheduling from "@/pages/Scheduling/index";
import BasicLayout from "@/pages/BasicLayout/index";
import Info from "@/pages/Info/index";
import AuthRoute from "./AuthRoute";
import ClassInfo from "@/pages/Info/ClassInfo";
import RoomInfo from "@/pages/Info/RoomInfo";
import CourseInfo from "@/pages/Info/CourseInfo";
const router = createBrowserRouter([
  {
    path: "/",
    element: <BasicLayout />,
    children: [
      {
        path: "/info",
        element: (
          <AuthRoute>
            <Info />
          </AuthRoute>
        ),
        children: [
          {
            path: "classInfo",
            element: <ClassInfo />,
          },
          {
            path: "roomInfo",
            element: <RoomInfo />,
          },
          {
            path: "courseInfo",
            element: <CourseInfo />,
          },
        ],
      },
      {
        path: "/switching",
        element: <Switching />,
      },
      {
        path: "/scheduling",
        element: <Scheduling />,
      },
      {
        path: "/result",
        element: <Result />,
      },
    ],
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/register",
    element: <Register />,
  },
]);
export { router };
