import { Outlet, useNavigate } from "react-router-dom";
import { Divider, Popover, Steps } from "antd";
//气泡卡片组件
const customDot = (dot, { status, index }) => (
  <Popover
    content={
      <span>
        step {index} 状态: {status}
      </span>
    }
  >
    {dot}
  </Popover>
);
const ModuleContainer = ({ steps, current }) => {
  const navigate = useNavigate();
  const handleStepClick = (current) => {
    console.log("current" + current);
    console.log("steps[current].path" + steps[current].path);
    if (steps[current]?.path) {
      navigate(steps[current].path);
    }
  };
  return (
    <div className="flex flex-col h-full">
      {steps && (
        <Steps
          current={current}
          items={steps}
          className="[&_.ant-steps-item-active_.ant-steps-item-title]:!text-blue-600"
          progressDot={customDot}
          onChange={handleStepClick}
        />
      )}
      <Divider
        style={{
          borderColor: "#F5F5F5",
          margin: 20,
        }}
      />
      <div className="flex-1 bg-gray-100 rounded-lg p-6">
        <Outlet />
      </div>
    </div>
  );
};

export default ModuleContainer;
