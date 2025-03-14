import { Popover, Steps, Divider } from "antd";
// 步骤条组件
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
const Info = () => {
  return (
    <div>
      <Steps
        current={1}
        progressDot={customDot}
        className="scale-90 transform origin-top-left mb-4"
        items={[
          {
            title: "调整课表",
            description: "手动调整课表",
          },
          {
            title: "查看课表",
            description: "查看调整好的课表",
          },
          {
            title: "课表质量",
            description: "查看AI调课的质量",
          },
        ]}
      />
      <Divider
        style={{
          borderColor: "#F5F5F5",
        }}
      ></Divider>
      <div className="bg-gray-100 min-h-[420px] rounded-lg p-6">
        {/* 这里放置你的内容 */}
      </div>
    </div>
  );
};
export default Info;
