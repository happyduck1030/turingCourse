import React from "react";
import ModuleContainer from "@/components/ModuleContainer/index";
import { useLocation } from "react-router-dom";
const Info = () => {
  // 步骤条组件
  const steps = [
    {
      title: "班级信息",
      description: "上传班级信息",
      status: "finish",
      path: "/info/classInfo",
    },
    {
      title: "任课信息",
      description: "上传教师任课信息",
      status: "finish",
      path: "/info/courseInfo",
    },
    {
      title: "教室信息",
      description: "上传学校教室信息",
      status: "finish",
      path: "/info/roomInfo",
    },
  ];
  const location = useLocation();
  const getCurrentSteps = () => {
    // 这个函数是用来根据当前路由更新步骤条的激活状态
    if (location.pathname.includes("courseInfo")) return 1;
    if (location.pathname.includes("roomInfo")) return 2;
    return 0;
  };
  return (
    <div>
      <ModuleContainer
        steps={steps}
        current={getCurrentSteps()}
      ></ModuleContainer>
    </div>
  );
};
export default Info;
