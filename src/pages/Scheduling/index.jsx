import React from "react";
import ModuleContainer from "@/components/ModuleContainer/index";
import { useLocation } from "react-router-dom";

const Scheduling = () => {
  const location = useLocation();
  const steps = [
    {
      title: "时间约束",
      description: "设置不排课的时间",
      status: "finish",
      path: "/scheduling/time",
    },
    {
      title: "连排设置",
      description: "设置连续上课的时间",
      status: "finish",
      path: "/scheduling/inline",
    },
    {
      title: "合班",
      description: "设置班级一起上课的课程",
      status: "finish",
      path: "/scheduling/fixed-class",
    },
    {
      title: "固定教室",
      description: "设置班级上课的固定教室",
      status: "finish",
      path: "/scheduling/fixed-room",
    },
    {
      title: "预排",
      description: "课表预排",
      status: "finish",
      path: "/scheduling/pre",
    },
    {
      title: "课表生成",
      description: "AI生成课表",
      status: "finish",
      path: "/scheduling/generation",
    },
  ];
  const getCurrentSteps = () => {
    // 这个函数是用来根据当前路由更新步骤条的激活状态
    if (location.pathname.includes("inline")) return 1;
    if (location.pathname.includes("fixed-class")) return 2;
    if (location.pathname.includes("fixed-room")) return 3;
    if (location.pathname.includes("pre")) return 4;
    if (location.pathname.includes("generation")) return 5;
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
export default Scheduling;
