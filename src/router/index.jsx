import { createBrowserRouter } from "react-router-dom";
// 页面组件
import Login from "@/pages/Login/index";
import Register from "@/pages/register/index";
import Switching from "@/pages/Switching/index";
import Result from "@/pages/Result/index";
import Scheduling from "@/pages/Scheduling/index";
import BasicLayout from "@/pages/BasicLayout/index";
import Info from "@/pages/Info/index";
import Home from "@/pages/Home/index";
import PersonalInfo from "@/pages/PersonalInfo/index";
import CourseTask from "@/pages/CourseTask/index";
// 多级路由组件
import AuthRoute from "./AuthRoute";
import ClassInfo from "@/pages/Info/ClassInfo";
import RoomInfo from "@/pages/Info/RoomInfo";
import CourseInfo from "@/pages/Info/CourseInfo";

import TimeConstrant from "@/pages/Scheduling/TimeConstrant/index";
import FixedRoom from "@/pages/Scheduling/FixedRoom/index";
import PreScheduling from "@/pages/Scheduling/PreScheduling/index";
import Generation from "@/pages/Scheduling/Generation/index";
import InlineSettings from "@/pages/Scheduling/InlineSettings/index";
import Rules from "@/pages/Scheduling/Rules/index";
import FixedClass from "@/pages/Scheduling/FixedClass/index";
const router = createBrowserRouter([
  {
    path: "/home",
    element: <Home />,
  },
  {
    path: "/rules",
    element: <Rules />,
  },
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
        children: [
          {
            path: "/scheduling/timeConstrant",
            element: <TimeConstrant />,
          },
          {
            path: "/scheduling/fixedClass",
            element: <FixedClass />,
          },
          {
            path: "/scheduling/fixedRoom",
            element: <FixedRoom />,
          },
          {
            path: "/scheduling/preScheduling",
            element: <PreScheduling />,
          },
          {
            path: "/scheduling/generation",
            element: <Generation />,
          },
          {
            path: "/scheduling/inlineSettings",
            element: <InlineSettings />,
          },
        ],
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
  {
    path: "/personalInfo",
    element: <PersonalInfo />,
  },
  {
    path: "/courseTask",
    element: <CourseTask />,
  },
]);
export { router };
