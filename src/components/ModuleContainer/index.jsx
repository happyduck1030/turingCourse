import { Outlet, useNavigate } from "react-router-dom";
import { Divider, Steps } from "antd";
import { LoadingOutlined, CheckOutlined } from "@ant-design/icons"; // 添加 CheckOutlined

const ModuleContainer = ({ steps, current }) => {
  const navigate = useNavigate();

  const processedSteps = steps?.map((step, index) => ({
    ...step,
    status: index < current ? "finish" : index === current ? "process" : "wait",
    icon:
      index < current ? (
        <CheckOutlined />
      ) : index === current ? (
        <LoadingOutlined />
      ) : null,
  }));
  const handleStepClick = (current) => {
    if (steps[current]?.path) {
      navigate(steps[current].path);
    }
  };
  return (
    <div className="flex flex-col h-full pt-8">
      {steps && (
        <Steps
          current={current}
          items={processedSteps}
          className="[&_.ant-steps-item-active_.ant-steps-item-title]:!text-blue-600"
          onChange={handleStepClick}
        />
      )}
      <Divider
        style={{
          borderColor: "#F5F5F5",
          margin: 20,
        }}
      />
      <div className="flex-1 bg-gray-100 rounded-lg p-4">
        <Outlet />
      </div>
    </div>
  );
};

export default ModuleContainer;
