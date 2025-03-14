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
            title: "时间约束",
            description: "设置不排课的时间",
          },
          {
            title: "连排设置",
            description: "设置连续上课的时间",
          },
          {
            title: "合班",
            description: "设置班级一起上课的课程",
          },
          {
            title: "固定教室",
            description: "设置班级上课的固定教室",
          },
          {
            title: "预排",
            description: "课表预排",
          },
          {
            title: "课表生成",
            description: "AI生成课表",
          },
        ]}
      />
      <Divider
        style={{
          borderColor: "#F5F5F5",
        }}
      ></Divider>
      <div className="bg-gray-100 min-h-[400px] rounded-lg p-6">
        {/* 这里放置你的内容 */}
      </div>
    </div>
  );
};
export default Info;
