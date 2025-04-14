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
import NotFound from "@/pages/NotFound";
import Feedback from "@/pages/Feedback/index";
import Manual from "@/pages/Manual/index";
import Help from "@/pages/Help/index";

import AuthRoute from "./AuthRoute";
import ClassInfo from "@/pages/Info/ClassInfo";
import RoomInfo from "@/pages/Info/RoomInfo";
import CourseInfo from "@/pages/Info/CourseInfo";

import TimeConstrant from "@/pages/Scheduling/TimeConstrant/index";
import FixedRoom from "@/pages/Scheduling/FixedRoom/index";
import PreScheduling from "@/pages/Scheduling/PreScheduling/index";
import Generation from "@/pages/Scheduling/Generation/index";
import InlineSettings from "@/pages/Scheduling/InlineSettings/index";
import FixedClass from "@/pages/Scheduling/FixedClass/index";

import ScheduleAdjustment from "@/pages/Result/ScheduleAdjustment";
import ScheduleQualityAnalysis from "@/pages/Result/ScheduleQualityAnalysis";
import ScheduleViewer from "@/pages/Result/ScheduleViewer";
const router = createBrowserRouter([
  {
    path: "/",
    element: <Login />,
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
    path: "/home",
    element: (
      <AuthRoute>
        <Home />
      </AuthRoute>
    ),
  },
  {
    path: "/courseTask",
    element: (
      <AuthRoute>
        <CourseTask />
      </AuthRoute>
    ),
  },
  {
    path: "/feedback",
    element: (
      <AuthRoute>
        <Feedback />
      </AuthRoute>
    ),
  },
  {
    path: "/manual",
    element: (
      <AuthRoute>
        <Manual />
      </AuthRoute>
    ),
  },
  {
    path: "/help",
    element: (
      <AuthRoute>
        <Help />
      </AuthRoute>
    ),
  },
  {
    path: "/personalInfo",
    element: (
      <AuthRoute>
        <PersonalInfo />
      </AuthRoute>
    ),
  },
  // 主布局路由
  {
    // path: "/basiclayout",
    path: "/",
    element: (
      <AuthRoute>
        <BasicLayout />
      </AuthRoute>
    ),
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
            element: (
              <AuthRoute>
                <ClassInfo />
              </AuthRoute>
            ),
          },
          {
            path: "class",
            element: (
              <AuthRoute>
                <ClassInfo />
              </AuthRoute>
            ),
          },
          {
            path: "room",
            element: (
              <AuthRoute>
                <RoomInfo />
              </AuthRoute>
            ),
          },
          {
            path: "course",
            element: (
              <AuthRoute>
                <CourseInfo />
              </AuthRoute>
            ),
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
  // 404
  {
    path: "*",
    element: <NotFound />,
  },
]);

export { router };
