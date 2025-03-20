import { createBrowserRouter } from "react-router-dom";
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

import ScheduleAdjustment from "@/pages/Result/ScheduleAdjustment";
import ScheduleQualityAnalysis from "@/pages/Result/ScheduleQualityAnalysis";
import ScheduleViewer from "@/pages/Result/ScheduleViewer";
const router = createBrowserRouter([
  // 登录注册路由
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/register",
    element: <Register />,
  },
  // 独立页面路由
  {
    path: "/home",
    element: <Home />,
  },
  {
    path: "/rules",
    element: <Rules />,
  },
  {
    path: "/personalInfo",
    element: <PersonalInfo />,
  },
  {
    path: "/courseTask",
    element: <CourseTask />,
  },
  // 主布局路由
  {
    path: "/",
    element: <BasicLayout />,
    children: [
      {
        path: "info",
        element: (
          <AuthRoute>
            <Info />
          </AuthRoute>
        ),
        children: [
          {
            index: true,
            element: <ClassInfo />,
          },
          {
            path: "class",
            element: <ClassInfo />,
          },
          {
            path: "room",
            element: <RoomInfo />,
          },
          {
            path: "course",
            element: <CourseInfo />,
          },
        ],
      },
      {
        path: "switching",
        element: <Switching />,
      },
      {
        path: "scheduling",
        element: <Scheduling />,
        children: [
          {
            index: true,
            element: <TimeConstrant />,
          },
          {
            path: "time",
            element: <TimeConstrant />,
          },
          {
            path: "inline",
            element: <InlineSettings />,
          },
          {
            path: "fixed-class",
            element: <FixedClass />,
          },
          {
            path: "fixed-room",
            element: <FixedRoom />,
          },
          {
            path: "pre",
            element: <PreScheduling />,
          },
          {
            path: "generation",
            element: <Generation />,
          },
        ],
      },
      {
        path: "result",
        element: <Result />,
        children: [
          {
            index: true,
            element: <ScheduleAdjustment />,
          },
          {
            path: "adjustment",
            element: <ScheduleAdjustment />,
          },
          {
            path: "quality",
            element: <ScheduleQualityAnalysis />,
          },
          {
            path: "viewer",
            element: <ScheduleViewer />,
          },
        ],
      },
    ],
  },
]);

export { router };
