import ModuleContainer from "@/components/ModuleContainer/index";
import { useLocation } from "react-router-dom";
import React from "react";

const Result = () => {
  // 步骤条组件
  const steps = [
    {
      title: "调整课表",
      description: "手动调整班级/教师课表",
      status: "finish",
      path: "/result/adjustment",
    },
    {
      title: "查看课表",
      description: "查看最终课表结果",
      status: "finish",
      path: "/result/viewer",
    },
    {
      title: "课表质量",
      description: "评估本次智排课表质量",
      status: "finish",
      path: "/result/quality",
    },
  ];
  const location = useLocation();
  const getCurrentSteps = () => {
    // 这个函数是用来根据当前路由更新步骤条的激活状态
    if (location.pathname.includes("viewer")) return 1;
    if (location.pathname.includes("quality")) return 2;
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
export default Result;
